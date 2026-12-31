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
    local = page.locator("#two-screens")
    expect(local.locator('[data-v-out="listA"]')).to_have_text("甲")
    local.locator('[data-v-choice="tabs"]').click()
    expect(local.locator('[data-v-out="listA"]')).to_have_text("甲、乙")
    local.locator('[data-v-choice="ports"]').click()
    expect(local.locator('[data-v-out="listA"]')).to_have_text("甲")

    count = page.locator('output[for="v-race-step"]')
    expect(count).to_contain_text("9 人")
    page.locator('#last-place [data-v-choice="together"]').click()
    expect(count).to_contain_text("8 人")

    delay = page.locator("#v-delay")
    final = page.locator('#reply-order [data-v-out="last"]')
    delay.press("Home")
    expect(final).to_have_text("显示 5 人")
    delay.press("End")
    expect(final).to_have_text("显示 4 人")
    page.locator('#reply-order [data-v-out="guard"]').check()
    expect(final).to_have_text("显示 5 人")


def check_decisions(page):
    page.locator("#dc-wechat").uncheck()
    expect(page.locator("#dc-fee-b")).to_have_text("待确认")
    page.locator("#dc-wechat").check()
    expect(page.locator("#dc-fee-b")).to_contain_text("0 元")
    months = page.locator("#dc-months")
    months.press("Home")
    for n in range(3, 13):
        expect(page.locator("#dc-rent-a")).to_have_text(f"{3200*n+1600:,}")
        expect(page.locator("#dc-rent-b")).to_have_text(f"{3400*n:,}")
        if n == 8:
            expect(page.locator("#dc-rent-note")).to_contain_text("两套总费用相同")
        months.press("ArrowRight")
    expect(page.locator("#dc-cash-note")).to_contain_text("乙还差 3,600 元")
    page.locator("#dc-cash").press("End")
    expect(page.locator("#dc-cash-note")).to_contain_text("两套房都付得起")
    page.locator("#dc-retain").press("End")
    expect(page.locator("#dc-bill-note")).to_contain_text("多花 49 元")


def check_writing(page):
    for key in ("act", "scope", "time"):
        page.locator(f'[data-restore="{key}"]').click()
    expect(page.locator(".w-after")).to_have_text("我建议我们组再试四周。")
    page.locator('[data-basis="extra"]').click()
    expect(page.locator("#meeting-copy")).to_contain_text("160 人·分")
    page.locator("#four-weeks").check()
    expect(page.locator("#meeting-copy")).to_contain_text("640 人·分")

    requests = []

    def record(request):
        requests.append(request.url)

    page.on("request", record)
    before = "会前比原来多用约 <b>10 分钟</b>。"
    after = "会前只需用 <b>10 分钟</b>。"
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
    # The editing example quotes the shelf's actual introduction to the second book.
    blurb = page.locator('[data-edition="decisions"] > p').text_content()
    for book, test in BOOKS.items():
        title = page.locator(f'[data-edition="{book}"] h2').text_content()
        link = page.locator(f'[data-edition="{book}"] .shelf-next')
        expect(link).to_have_text("开始阅读")
        link.click()
        expect(page.locator(".book-intro h1")).to_have_attribute("aria-label", title)
        if book == "writing":
            expect(page.locator("#book-copy .w-versions .w-text").first).to_have_text(blurb)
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
