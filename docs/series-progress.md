# ai-rookie 系列读本进度

[系列书架](../books/index.html) · [书架截图](screenshots/09-series-books.png) · [最初的选题讨论稿](next-book-topics.md)

三本书已在 `explore/next-book-topics` 整合，合计 27 章、29 幅交互图和 63 个词条。各书都可以一直往下读，不用先答题或操作插图。原书八章保留在原位置。

| 读本及提纲 | 会话内子任务 | 本地 Git 分支 | 分支提交 | 阅读 | 章 / 图 / 词条 |
| --- | --- | --- | --- | --- | --- |
| [用 AI 做第一个小工具](../books/vibe/outline.md) | `/root/vibe` | `book/vibe-coding` | `fe0808f` | [正文](../books/vibe/index.html) | 11 / 11 / 28 |
| [和 AI 一起做功课](../books/decisions/outline.md) | `/root/decisions` | `book/decisions` | `a082ceb` | [正文](../books/decisions/index.html) | 8 / 10 / 18 |
| [让 AI 帮我改稿](../books/writing/outline.md) | `/root/writing` | `book/writing` | `9c01c5e` | [正文](../books/writing/index.html) | 8 / 8 / 17 |

三个子任务都已完成，使用 GPT-6.3 Astra 持续模式。它们属于同一次云任务，表中的路径标明分工。主任务负责统一校读、重写改稿篇正文、绘制封面、整合和验收。各书分支的首页只连到本书，正文和随文图与整合版一致。本页记录校读完成时的提交，后续变化可从各分支的 Git 历史查看。

## 本次校订

- **书架**　介绍每本书写给谁看、会学到什么。保留羽毛球场、出租屋和手改稿纸三幅封面，第三幅的改句和计时表取自正文。
- **编程**　沿着报名表里的一个名字，讲清浏览器、服务器和数据库分别做什么。用两个独立的浏览器环境和同源标签页比较，另用 SQLite 和本地 HTTP 服务复现并发、重试、响应乱序、迁移与恢复。书里的图用示例数据在本页演示。
- **做功课**　把房源介绍和收费说明一起列出，先算半年、全年总价，再看签约日的现金。分别核对了租期、预算、加价和宽带套餐。引用《住房租赁条例》和 AI 迎合实验的地方都链接到原始材料。
- **改稿**　用书架上一段介绍比较书介和正文各该留哪些话。其后七章改同一封工作邮件，讲建议和决定、原话和转述、数字的根据和语气的轻重。最后一章给出全文。可以贴进自己的两稿逐字比较，文字只在当前页处理。

## 验收记录

- 用 Chromium 从原书进入书架，核对三本书的入口、目录、键盘查词、随文释义和阅读位置。关闭脚本后，全部正文、图注和词条仍可见。关闭浏览器存储后也能正常阅读。
- 复查三个单书分支的入口和返回路径。原书首页和八章正文的实操实验台仍从右下角打开。阅读与验收均未调用付费模型。
- 核对书架文字与改稿篇图 1.1，确认两处引用一致。用测试稿验证逐字增删、换行和特殊字符，输入时未向网络发送文字，也未把稿件写入站点存储。
- 在 A4 和 Letter 上分别核对封面目录、章名、图注、页码和卷末词典。按表中顺序，A4 样张为 28、20、19 页，Letter 样张为 29、22、20 页。打印设备和选项会影响分页。
- 验收使用 Chromium 的桌面、窄屏和触控模拟，尚未覆盖实体手机、Safari 或 Firefox。

在根目录运行 `python3 tests/check_books.py` 可用 Python 标准库核对图号、词条、章节和文件引用。装有 Python Playwright 和 Chromium 的开发环境还可运行 `python3 tests/read_books.py`。测试在本机临时端口打开网页，结束时关闭服务。


## 在这台云电脑看文件和提交

整合工作区为 `/workspace/ai-rookie`，分支为 `explore/next-book-topics`。另三份工作区具有各自的分支。各书目录下的 `outline.md` 是策划提纲，`index.html` 是读本，`labs.js` 和 `labs.css` 对应随文插图。

```sh
git -C /workspace/ai-rookie worktree list
for book in vibe decisions writing
do
    folder="/workspace/ai-rookie-$book"
    git -C "$folder" status --short --branch --untracked-files=all
    git -C "$folder" log -5 --oneline -- "books/$book/"
done
```

用仓库自带的 `./start.sh` 即可阅读。三本书分别位于 `/books/vibe/`、`/books/decisions/`、`/books/writing/`。在整合版，也可直接打开 `books/index.html`，或访问本地服务的 `/books/`。阅读无需 API 密钥。
