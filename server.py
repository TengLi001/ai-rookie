#!/usr/bin/env python3
"""Static course server & password-gated OpenAI API proxy for ai-rookie.

Zero third-party dependencies (Python 3 standard library only).
Supports both local development (127.0.0.1:8787) and Google Cloud Run (0.0.0.0:$PORT).
Reads the OpenAI API key strictly server-side, enforces HMAC-signed session unlock
for /api/chat, and blocks HTTP access to key/config/server files.
"""

from __future__ import annotations

import argparse
import hashlib
import hmac
import json
import os
import plistlib
import posixpath
import re
import secrets
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import deque
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Deque, Dict, List, Optional, Tuple

BASE_DIR = Path(__file__).resolve().parent
OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions"

DEFAULT_MODEL = "gpt-6-luna"
MODELS_CONFIG: List[Dict[str, str]] = [
    {
        "id": "gpt-6-luna",
        "label": "6 luna · 轻量省流 (推荐实验)",
        "shortName": "6 luna",
        "tier": "fast",
    },
    {
        "id": "gpt-6.2-sol",
        "label": "6.2 sol · 旗舰深度 (复杂推理)",
        "shortName": "6.2 sol",
        "tier": "flagship",
    },
]
ALLOWED_MODEL_IDS = {m["id"] for m in MODELS_CONFIG}

# Precomputed SHA-256 hex digests for default unlock passphrases (no plaintext stored).
DEFAULT_PASSWORD_HASHES: Tuple[str, ...] = (
    "9f739e3ada93ffef1339b6043d1ac845b6342c34335a492da542532b21b8688c",
    "a4b8f628595e9b7ce8ca414c1f21ea8d23ab4945cd3a1d01381b9a482b833124",
)

COOKIE_NAME = "ai_rookie_lab"
TOKEN_TTL_SECONDS = 86400  # 24 hours

MAX_REQUEST_BODY_BYTES = 2 * 1024 * 1024  # 2 MB
MAX_COMPLETION_TOKENS_CAP = 2048
DEFAULT_MAX_COMPLETION_TOKENS = 512
VALID_REASONING_EFFORTS = {"none", "minimal", "low", "medium", "high"}

UNLOCK_FAIL_LIMIT = 10
UNLOCK_FAIL_WINDOW_SEC = 300  # 5 minutes
CHAT_RATE_LIMIT = 30
CHAT_RATE_WINDOW_SEC = 60  # 1 minute

_KEY_REDACT_RE = re.compile(r"sk-[A-Za-z0-9_\-]{10,}")


def _redact_secrets(text: str) -> str:
    """Ensure no API key pattern can ever leak in error messages or logs."""
    if not text:
        return ""
    return _KEY_REDACT_RE.sub("[REDACTED_KEY]", text)


def _sha256_hex(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def load_password_hashes() -> Tuple[str, ...]:
    """Load allowed unlock password SHA-256 digests from env or defaults."""
    raw = os.environ.get("LAB_PASSWORDS", "").strip()
    if raw:
        items = [p.strip() for p in raw.split(",") if p.strip()]
        if items:
            return tuple(_sha256_hex(p) for p in items)
    return DEFAULT_PASSWORD_HASHES


def load_session_secret() -> bytes:
    """Load HMAC signing secret from LAB_SESSION_SECRET env var or generate ephemeral key."""
    env_secret = os.environ.get("LAB_SESSION_SECRET", "").strip()
    if env_secret:
        return env_secret.encode("utf-8")
    return secrets.token_bytes(32)


def issue_session_token(secret: bytes, ttl_seconds: int = TOKEN_TTL_SECONDS) -> str:
    """Create an HMAC-SHA256 signed session token: v1.<exp>.<nonce>.<sig>."""
    exp = int(time.time()) + ttl_seconds
    nonce = secrets.token_hex(8)
    payload = f"v1.{exp}.{nonce}"
    sig = hmac.new(secret, payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def verify_session_token(token: str, secret: bytes) -> bool:
    """Verify HMAC-SHA256 signature and expiration in constant time."""
    if not token or not isinstance(token, str):
        return False
    parts = token.strip().split(".")
    if len(parts) != 4:
        return False
    version, exp_str, nonce, provided_sig = parts
    if version != "v1" or not exp_str.isdigit() or not nonce or len(provided_sig) != 64:
        return False
    if int(exp_str) <= int(time.time()):
        return False
    payload = f"{version}.{exp_str}.{nonce}"
    expected_sig = hmac.new(secret, payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected_sig, provided_sig)


class SlidingWindowLimiter:
    """Thread-safe per-IP sliding window counter for brute-force & chat rate limiting."""

    def __init__(self, limit: int, window_seconds: int) -> None:
        self._limit = limit
        self._window = window_seconds
        self._lock = threading.Lock()
        self._buckets: Dict[str, Deque[float]] = {}

    def _prune(self, bucket: Deque[float], now: float) -> None:
        cutoff = now - self._window
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()

    def is_limited(self, key: str) -> bool:
        now = time.monotonic()
        with self._lock:
            bucket = self._buckets.get(key)
            if not bucket:
                return False
            self._prune(bucket, now)
            if not bucket:
                self._buckets.pop(key, None)
                return False
            return len(bucket) >= self._limit

    def record(self, key: str) -> int:
        now = time.monotonic()
        with self._lock:
            bucket = self._buckets.setdefault(key, deque())
            self._prune(bucket, now)
            bucket.append(now)
            return len(bucket)

    def check_and_record(self, key: str) -> bool:
        """Atomically check limit; return True if allowed and recorded, False if limited."""
        now = time.monotonic()
        with self._lock:
            bucket = self._buckets.setdefault(key, deque())
            self._prune(bucket, now)
            if len(bucket) >= self._limit:
                return False
            bucket.append(now)
            return True

    def clear(self, key: str) -> None:
        with self._lock:
            self._buckets.pop(key, None)


def _extract_key_from_textclipping(path: Path) -> str:
    """Extract UTF-8 plain text from a macOS .textClipping plist safely."""
    try:
        raw = path.read_bytes()
        data = plistlib.loads(raw)
    except Exception:
        return ""

    if not isinstance(data, dict):
        return ""

    uti = data.get("UTI-Data")
    if isinstance(uti, dict):
        val = uti.get("public.utf8-plain-text")
        if isinstance(val, bytes):
            val = val.decode("utf-8", errors="ignore")
        if isinstance(val, str) and val.strip():
            return val.strip()

        for v in uti.values():
            if isinstance(v, bytes):
                v = v.decode("utf-8", errors="ignore")
            if isinstance(v, str) and v.strip().startswith("sk-"):
                return v.strip()

    return ""


def load_api_key(base_dir: Path = BASE_DIR) -> str:
    """Load OpenAI API key strictly server-side from env or local key files."""
    env_key = os.environ.get("OPENAI_API_KEY", "").strip()
    if env_key:
        return env_key

    plain_path = base_dir / "openai-api-key"
    if plain_path.is_file():
        try:
            content = plain_path.read_text(encoding="utf-8", errors="ignore").strip()
            if content:
                return content
        except Exception:
            pass

    clip_path = base_dir / "openai-api-key.textClipping"
    if clip_path.is_file():
        clip_key = _extract_key_from_textclipping(clip_path)
        if clip_key:
            return clip_key

    return ""


def is_forbidden_static_path(raw_path: str) -> bool:
    """Block HTTP access to key files, .env files, git metadata, server source, or traversal."""
    parsed = urllib.parse.urlsplit(raw_path)
    decoded = urllib.parse.unquote(parsed.path or "/")
    decoded_slash = decoded.replace("\\", "/")

    raw_segments = [seg for seg in decoded_slash.split("/") if seg]
    norm_path = posixpath.normpath(decoded_slash)
    norm_segments = [seg for seg in norm_path.split("/") if seg]

    blocked_names = {"server.py", "dockerfile", ".dockerignore", ".gitignore", "start.sh"}

    for seg in raw_segments + norm_segments:
        low = seg.lower()
        if seg == "..":
            return True
        if low in blocked_names:
            return True
        if low.startswith("openai-api-key"):
            return True
        if low.startswith(".env"):
            return True
        if low == ".git" or low.startswith(".git"):
            return True
        if low.endswith(".textclipping") or low.endswith(".pem") or low.endswith(".key"):
            return True

    rel = norm_path.lstrip("/")
    try:
        resolved = (BASE_DIR / rel).resolve()
        resolved.relative_to(BASE_DIR)
    except Exception:
        return True

    return False


def build_upstream_payload(body: Dict[str, Any]) -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
    """Validate and normalize incoming /api/chat JSON for OpenAI Chat Completions."""
    if not isinstance(body, dict):
        return None, "Request body must be a JSON object."

    model = body.get("model") or DEFAULT_MODEL
    if not isinstance(model, str) or model not in ALLOWED_MODEL_IDS:
        allowed_list = ", ".join(sorted(ALLOWED_MODEL_IDS))
        return None, f"Model '{model}' is not allowed. Allowed models: {allowed_list}"

    messages = body.get("messages")
    if not isinstance(messages, list) or len(messages) == 0:
        return None, "Field 'messages' must be a non-empty array."

    stream = bool(body.get("stream", False))

    raw_max = body.get("max_completion_tokens")
    if raw_max is None:
        raw_max = body.get("max_tokens")
    if raw_max is None:
        max_tokens = DEFAULT_MAX_COMPLETION_TOKENS
    else:
        try:
            max_tokens = int(raw_max)
        except (TypeError, ValueError):
            return None, "Field 'max_tokens' / 'max_completion_tokens' must be an integer."
        max_tokens = max(1, min(MAX_COMPLETION_TOKENS_CAP, max_tokens))

    payload: Dict[str, Any] = {
        "model": model,
        "messages": messages,
        "max_completion_tokens": max_tokens,
        "stream": stream,
    }

    if stream:
        payload["stream_options"] = {"include_usage": True}

    tools = body.get("tools")
    has_tools = isinstance(tools, list) and len(tools) > 0
    if has_tools:
        payload["tools"] = tools
        if "tool_choice" in body and body["tool_choice"] is not None:
            payload["tool_choice"] = body["tool_choice"]

    if "response_format" in body and body["response_format"] is not None:
        payload["response_format"] = body["response_format"]

    if "stop" in body and body["stop"] is not None:
        payload["stop"] = body["stop"]

    req_effort = body.get("reasoning_effort")
    if isinstance(req_effort, str) and req_effort in VALID_REASONING_EFFORTS:
        reasoning_effort = req_effort
    else:
        reasoning_effort = "none"

    if has_tools:
        reasoning_effort = "none"

    payload["reasoning_effort"] = reasoning_effort

    if reasoning_effort == "none":
        if body.get("temperature") is not None:
            try:
                temp = float(body["temperature"])
                payload["temperature"] = max(0.0, min(2.0, temp))
            except (TypeError, ValueError):
                return None, "Field 'temperature' must be a number."
        if body.get("top_p") is not None:
            try:
                top_p = float(body["top_p"])
                payload["top_p"] = max(0.0, min(1.0, top_p))
            except (TypeError, ValueError):
                return None, "Field 'top_p' must be a number."

    return payload, None


def _adjust_payload_on_400(payload: Dict[str, Any], err_text: str) -> Optional[Dict[str, Any]]:
    """If OpenAI returns HTTP 400 on a parameter incompatibility, return an adjusted retry payload."""
    low = err_text.lower()
    adjusted = dict(payload)
    changed = False

    if "reasoning_effort" in low:
        if "none" in low and adjusted.get("reasoning_effort") == "none":
            adjusted.pop("reasoning_effort", None)
            adjusted.pop("temperature", None)
            adjusted.pop("top_p", None)
            changed = True
        elif "reasoning_effort" in adjusted:
            adjusted.pop("reasoning_effort", None)
            changed = True

    if "temperature" in low and "temperature" in adjusted:
        adjusted.pop("temperature", None)
        changed = True

    if "top_p" in low and "top_p" in adjusted:
        adjusted.pop("top_p", None)
        changed = True

    if "max_completion_tokens" in low and "max_completion_tokens" in adjusted:
        adjusted["max_tokens"] = adjusted.pop("max_completion_tokens")
        changed = True

    return adjusted if changed else None


class CourseServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

    def __init__(
        self,
        server_address: Tuple[str, int],
        handler_cls: type,
        api_key: str,
        password_hashes: Tuple[str, ...],
        session_secret: bytes,
    ):
        super().__init__(server_address, handler_cls)
        self._api_key = api_key
        self._password_hashes = password_hashes
        self._session_secret = session_secret
        self._unlock_limiter = SlidingWindowLimiter(UNLOCK_FAIL_LIMIT, UNLOCK_FAIL_WINDOW_SEC)
        self._chat_limiter = SlidingWindowLimiter(CHAT_RATE_LIMIT, CHAT_RATE_WINDOW_SEC)


class CourseRequestHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args: Any, **kwargs: Any):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def log_message(self, format: str, *args: Any) -> None:
        msg = _redact_secrets(format % args)
        sys.stderr.write(f"[{self.log_date_time_string()}] {msg}\n")

    def _client_ip(self) -> str:
        xff = self.headers.get("X-Forwarded-For", "").strip()
        if xff:
            first = xff.split(",")[0].strip()
            if first:
                return first
        return str(self.client_address[0]) if self.client_address else "unknown"

    def _is_https_request(self) -> bool:
        proto = self.headers.get("X-Forwarded-Proto", "").strip().lower()
        return proto == "https"

    def _extract_request_token(self) -> str:
        header_tok = self.headers.get("X-Lab-Token", "").strip()
        if header_tok:
            return header_tok
        cookie_hdr = self.headers.get("Cookie", "")
        if cookie_hdr:
            try:
                jar = SimpleCookie()
                jar.load(cookie_hdr)
                morsel = jar.get(COOKIE_NAME)
                if morsel and morsel.value:
                    return morsel.value.strip()
            except Exception:
                pass
        return ""

    def _is_unlocked(self) -> bool:
        secret = getattr(self.server, "_session_secret", b"")
        token = self._extract_request_token()
        return verify_session_token(token, secret)

    def _build_cookie_header(self, value: str, max_age: int) -> str:
        parts = [
            f"{COOKIE_NAME}={value}",
            "Path=/",
            "HttpOnly",
            "SameSite=Lax",
            f"Max-Age={max_age}",
        ]
        if self._is_https_request():
            parts.append("Secure")
        return "; ".join(parts)

    def _send_json(
        self,
        status: int,
        data: Any,
        extra_headers: Optional[Dict[str, str]] = None,
    ) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(raw)

    def _read_json_body(self) -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None, "Invalid Content-Length header."

        if content_length <= 0 or content_length > MAX_REQUEST_BODY_BYTES:
            return None, f"Request body size must be between 1 and {MAX_REQUEST_BODY_BYTES} bytes."

        try:
            raw_body = self.rfile.read(content_length)
            body = json.loads(raw_body.decode("utf-8"))
        except Exception:
            return None, "Request body must be valid UTF-8 JSON."

        if not isinstance(body, dict):
            return None, "Request body must be a JSON object."
        return body, None

    def _get_api_key(self) -> str:
        key = getattr(self.server, "_api_key", "")
        if key:
            return key
        fresh = load_api_key(BASE_DIR)
        if fresh:
            setattr(self.server, "_api_key", fresh)
        return fresh

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Allow", "GET, HEAD, POST, OPTIONS")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_HEAD(self) -> None:
        parsed_path = urllib.parse.urlsplit(self.path).path
        if parsed_path == "/api/health":
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        if is_forbidden_static_path(self.path):
            self.send_response(HTTPStatus.FORBIDDEN)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        super().do_HEAD()

    def do_GET(self) -> None:
        parsed_path = urllib.parse.urlsplit(self.path).path

        if parsed_path == "/api/health":
            api_configured = bool(self._get_api_key())
            self._send_json(
                HTTPStatus.OK,
                {
                    "ok": True,
                    "apiConfigured": api_configured,
                    "passwordRequired": True,
                    "unlocked": self._is_unlocked(),
                    "defaultModel": DEFAULT_MODEL,
                    "models": MODELS_CONFIG,
                },
            )
            return

        if is_forbidden_static_path(self.path):
            self._send_json(HTTPStatus.FORBIDDEN, {"error": "Forbidden"})
            return

        super().do_GET()

    def do_POST(self) -> None:
        parsed_path = urllib.parse.urlsplit(self.path).path
        if parsed_path == "/api/unlock":
            self._handle_unlock()
            return
        if parsed_path == "/api/lock":
            self._handle_lock()
            return
        if parsed_path == "/api/chat":
            self._handle_chat()
            return
        self._send_json(HTTPStatus.NOT_FOUND, {"error": {"message": "Not found"}})

    def _handle_unlock(self) -> None:
        client_ip = self._client_ip()
        limiter: SlidingWindowLimiter = getattr(self.server, "_unlock_limiter")
        if limiter.is_limited(client_ip):
            self._send_json(
                HTTPStatus.TOO_MANY_REQUESTS,
                {"ok": False, "error": "口令尝试次数过多，请 5 分钟后再试。"},
            )
            return

        body, err = self._read_json_body()
        if err or body is None:
            self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": err or "Invalid request"})
            return

        password = body.get("password")
        if not isinstance(password, str) or not password.strip():
            limiter.record(client_ip)
            self._send_json(
                HTTPStatus.UNAUTHORIZED,
                {"ok": False, "error": "口令不正确，请向分享人确认实验解锁密码。"},
            )
            return

        candidate_hash = _sha256_hex(password.strip())
        allowed_hashes: Tuple[str, ...] = getattr(self.server, "_password_hashes", DEFAULT_PASSWORD_HASHES)
        matched = False
        for expected_hash in allowed_hashes:
            if hmac.compare_digest(candidate_hash, expected_hash):
                matched = True

        if not matched:
            limiter.record(client_ip)
            self._send_json(
                HTTPStatus.UNAUTHORIZED,
                {"ok": False, "error": "口令不正确，请向分享人确认实验解锁密码。"},
            )
            return

        limiter.clear(client_ip)
        secret: bytes = getattr(self.server, "_session_secret")
        token = issue_session_token(secret, TOKEN_TTL_SECONDS)
        cookie_val = self._build_cookie_header(token, TOKEN_TTL_SECONDS)
        self._send_json(
            HTTPStatus.OK,
            {"ok": True, "token": token},
            extra_headers={"Set-Cookie": cookie_val},
        )

    def _handle_lock(self) -> None:
        # Drain optional body cleanly for HTTP/1.1 keep-alive safety
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if 0 < length <= 4096:
                self.rfile.read(length)
        except Exception:
            pass
        cookie_val = self._build_cookie_header("", 0)
        self._send_json(
            HTTPStatus.OK,
            {"ok": True},
            extra_headers={"Set-Cookie": cookie_val},
        )

    def _handle_chat(self) -> None:
        # Enforce server-side password unlock BEFORE checking or touching OpenAI!
        if not self._is_unlocked():
            self._send_json(
                HTTPStatus.UNAUTHORIZED,
                {
                    "error": "请先输入解锁口令以启用在线大模型实验。",
                    "code": "LOCKED",
                },
            )
            return

        client_ip = self._client_ip()
        chat_limiter: SlidingWindowLimiter = getattr(self.server, "_chat_limiter")
        if not chat_limiter.check_and_record(client_ip):
            self._send_json(
                HTTPStatus.TOO_MANY_REQUESTS,
                {"error": {"message": "请求过于频繁，请稍候片刻再试（每分钟上限 30 次）。"}},
            )
            return

        api_key = self._get_api_key()
        if not api_key:
            self._send_json(
                HTTPStatus.SERVICE_UNAVAILABLE,
                {
                    "error": {
                        "message": "OpenAI API key is not configured on the server. Set OPENAI_API_KEY or place openai-api-key.textClipping in the project root."
                    }
                },
            )
            return

        body, err = self._read_json_body()
        if err or body is None:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": {"message": err or "Invalid request"}})
            return

        payload, err_msg = build_upstream_payload(body)
        if err_msg or payload is None:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": {"message": err_msg or "Invalid request"}})
            return

        self._proxy_openai_chat(api_key, payload)

    def _open_upstream(self, api_key: str, payload: Dict[str, Any]) -> Any:
        data = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            OPENAI_CHAT_URL,
            data=data,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "Accept": "text/event-stream" if payload.get("stream") else "application/json",
            },
            method="POST",
        )
        return urllib.request.urlopen(req, timeout=120)

    def _proxy_openai_chat(self, api_key: str, payload: Dict[str, Any]) -> None:
        started_at = time.monotonic()
        stream = bool(payload.get("stream"))
        upstream_resp = None

        try:
            try:
                upstream_resp = self._open_upstream(api_key, payload)
            except urllib.error.HTTPError as err:
                err_body = err.read().decode("utf-8", errors="replace")
                if err.code == 400:
                    retry_payload = _adjust_payload_on_400(payload, err_body)
                    if retry_payload is not None:
                        try:
                            upstream_resp = self._open_upstream(api_key, retry_payload)
                        except urllib.error.HTTPError as retry_err:
                            retry_body = retry_err.read().decode("utf-8", errors="replace")
                            self._forward_upstream_error(retry_err.code, retry_body)
                            return
                    else:
                        self._forward_upstream_error(err.code, err_body)
                        return
                else:
                    self._forward_upstream_error(err.code, err_body)
                    return

            if stream:
                self._stream_sse_response(upstream_resp, payload["model"])
            else:
                raw_resp = upstream_resp.read()
                elapsed_ms = int((time.monotonic() - started_at) * 1000)
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(raw_resp)))
                self.send_header("Cache-Control", "no-store")
                self.send_header("X-Proxy-Model", payload["model"])
                self.send_header("X-Upstream-Latency-Ms", str(elapsed_ms))
                self.end_headers()
                self.wfile.write(raw_resp)
        except urllib.error.URLError as err:
            safe_reason = _redact_secrets(str(err.reason))
            self._send_json(
                HTTPStatus.BAD_GATEWAY,
                {"error": {"message": f"Unable to reach OpenAI API: {safe_reason}"}},
            )
        except (BrokenPipeError, ConnectionResetError):
            return
        except Exception as err:
            safe_msg = _redact_secrets(f"{type(err).__name__}: {err}")
            self._send_json(
                HTTPStatus.INTERNAL_SERVER_ERROR,
                {"error": {"message": f"Proxy internal error: {safe_msg}"}},
            )
        finally:
            if upstream_resp is not None:
                try:
                    upstream_resp.close()
                except Exception:
                    pass

    def _stream_sse_response(self, upstream_resp: Any, model_id: str) -> None:
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache, no-transform")
        self.send_header("Connection", "close")
        self.send_header("X-Accel-Buffering", "no")
        self.send_header("X-Proxy-Model", model_id)
        self.end_headers()
        self.close_connection = True

        try:
            for line in upstream_resp:
                if not line:
                    continue
                self.wfile.write(line)
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError):
            return

    def _forward_upstream_error(self, status_code: int, raw_body: str) -> None:
        safe_body = _redact_secrets(raw_body)
        try:
            parsed = json.loads(safe_body)
            self._send_json(status_code, parsed)
        except Exception:
            self._send_json(
                status_code,
                {"error": {"message": safe_body or f"Upstream HTTP {status_code}"}},
            )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Static course server & password-gated OpenAI API proxy for ai-rookie."
    )
    parser.add_argument(
        "--host",
        default=None,
        help="Bind address (defaults to 0.0.0.0 when PORT env var is set, else 127.0.0.1)",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=None,
        help="Port number (defaults to PORT env var or 8787)",
    )
    args = parser.parse_args()

    env_port = os.environ.get("PORT", "").strip()
    if args.port is not None:
        port = args.port
    elif env_port.isdigit():
        port = int(env_port)
    else:
        port = 8787

    if args.host is not None:
        host = args.host
    elif env_port:
        host = "0.0.0.0"
    else:
        host = "127.0.0.1"

    api_key = load_api_key(BASE_DIR)
    password_hashes = load_password_hashes()
    session_secret = load_session_secret()
    status_label = "Configured (key loaded server-side)" if api_key else "Not configured (offline preview mode)"

    server = CourseServer(
        (host, port),
        CourseRequestHandler,
        api_key=api_key,
        password_hashes=password_hashes,
        session_secret=session_secret,
    )
    print(f"ai-rookie Live Server listening on http://{host}:{port}")
    print(f"  Root directory : {BASE_DIR}")
    print(f"  OpenAI API key : {status_label}")
    print(f"  Password gate  : Enabled (server-side HMAC session lock, {len(password_hashes)} hash(es))")
    print(f"  Default model  : {DEFAULT_MODEL} (available: {', '.join(m['id'] for m in MODELS_CONFIG)})")
    print("  Security       : HTTP access to key, .env, git, and server files is blocked (403 Forbidden)")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
