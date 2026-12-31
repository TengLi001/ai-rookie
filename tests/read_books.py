"""Optional Chromium journey. Needs Playwright for Python, never a model key."""

from contextlib import contextmanager
from pathlib import Path
import secrets
import shutil
import sys
from threading import Thread

from playwright.sync_api import expect, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server import CourseRequestHandler, CourseServer


class Handler(CourseRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def local_course():
    with CourseServer(("127.0.0.1", 0), Handler, "", (), secrets.token_bytes(32)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}"
        finally:
            server.shutdown()
            thread.join()


def check_vibe(page):
    delay = page.locator("#v-delay")
    final = page.locator('#reply-order [data-v-out="last"]')
    delay.press("Home")
    expect(final).to_have_text("屏幕上 5 人")
    delay.press("End")
    expect(final).to_have_text("屏幕上 4 人")
    page.locator('#reply-order [data-v-out="guard"]').check()
    expect(final).to_have_text("屏幕上 5 人")


def check_decisions(page):
    months = page.locator("#dc-months")
    months.press("Home")
    for n in range(3, 13):
        expect(page.locator("#dc-rent-a")).to_have_text(f"{3200*n+1600:,}")
        expect(page.locator("#dc-rent-b")).to_have_text(f"{3400*n:,}")
        months.press("ArrowRight")
    expect(page.locator("#dc-cash-note")).to_contain_text("乙还差 3,600 元")
    page.locator("#dc-cash").press("End")
    expect(page.locator("#dc-cash-note")).to_contain_text("两套都付得起")


def check_writing(page):
    requests = []

    def record(request):
        requests.append(request.url)

    page.on("request", record)
    before = "原稿 <b>周五</b> 先发确定的几项。"
    after = "改稿 <b>周五</b> 发全部。"
    page.locator("#draft-a").fill(before)
    page.locator("#draft-b").fill(after)
    result = page.locator("#proof-result")
    expect(result.locator("b")).to_have_count(0)
    for excluded, text in [("ins", before), ("del", after)]:
        restored = result.evaluate("""(node, excluded) => {
            const copy = node.cloneNode(true);
            copy.querySelectorAll(excluded).forEach(item => item.remove());
            return copy.textContent;
        }""", excluded)
        assert restored == text
    page.locator("#draft-b").press("/")
    expect(page.locator("dialog[open]")).to_have_count(0)
    assert not requests, requests
    page.remove_listener("request", record)
    page.reload()
    assert before != page.locator("#draft-a").input_value()


BOOKS = {"vibe": check_vibe, "decisions": check_decisions, "writing": check_writing}


def read(page, base):
    page.goto(base)
    trigger = page.locator("#ai-live-lab-trigger")
    expect(trigger).to_be_visible()
    expect(trigger).to_have_css("position", "fixed")
    box = trigger.bounding_box()
    assert box["x"] > page.viewport_size["width"] / 2
    assert box["y"] > page.viewport_size["height"] / 2
    page.locator(".series-link").click()
    for book, test in BOOKS.items():
        link = page.locator(f'[data-edition="{book}"] .shelf-next')
        expect(link).to_have_text("开始阅读")
        link.click()
        expect(page.locator(".rb-start")).to_have_text("从头读起")
        page.locator(".rb-begin button").click()
        page.locator('.rb-list [href="#ch02"]').click()
        page.keyboard.press("/")
        expect(page.locator("#rb-dictionary")).to_be_visible()
        page.keyboard.press("Escape")
        test(page)
        # Return to the shelf from a stable anchor, then resume in this chapter.
        page.locator("#ch03").evaluate("node => node.scrollIntoView()")
        page.wait_for_function("k => localStorage.getItem(k) === 'ch03'", arg="ai-rookie:reader:" + book)
        page.locator(".rb-shelf").click()
        expect(link).to_have_text("接着上次读")
        link.click()
        expect(page.locator('.rb-list [href="#ch03"]')).to_have_attribute("aria-current", "location")
        page.locator(".rb-shelf").click()
    expect(page.locator(".shelf-next")).to_have_text(["接着上次读"] * len(BOOKS))


def main():
    with local_course() as base, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        errors = []
        for scripts in (True, False):
            page = browser.new_page(java_script_enabled=scripts, locale="zh-CN", reduced_motion="reduce")
            page.set_default_timeout(7000)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
            page.on("requestfailed", lambda r: errors.append(r.url))
            page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
            if scripts:
                read(page, base)
            else:
                for book in BOOKS:
                    page.goto(f"{base}/books/{book}/")
                    expect(page.locator(".chapter").last).to_be_visible()
                    expect(page.locator(".lab figcaption").last).to_be_visible()
                    expect(page.locator(".glossary dt").last).to_be_visible()
            page.close()
        browser.close()
        assert not errors, errors
        print("Passed: shelf, chapters, figures, draft comparison, bookmarks and scriptless reading")


if __name__ == "__main__":
    main()
