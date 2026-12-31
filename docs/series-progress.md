# ai-rookie 系列读本进度

三本首版已整合到 `explore/next-book-topics`，原书保留八章，三本新书合计 27 章、29 幅交互图、63 个词条。点击书名看各书的写作提纲，点击正文进入书页。网页里的目录、图和词典都可以跳过，顺着正文就能从开头读到结尾。

[系列书架](../books/index.html) · [书架截图](screenshots/09-series-books.png) · [最初的选题讨论](next-book-topics.md)

| 读本及提纲 | 会话内子任务 | 本地 Git 分支 | 分支版本 | 正文 | 章 / 图 / 词条 |
| --- | --- | --- | --- | --- | --- |
| [AI 写好了我的第一个小工具](../books/vibe/outline.md) | `/root/vibe` | `book/vibe-coding` | `f04920a` | [正文](../books/vibe/index.html) | 11 / 11 / 28 |
| [和 AI 一起做功课](../books/decisions/outline.md) | `/root/decisions` | `book/decisions` | `50e9554` | [正文](../books/decisions/index.html) | 8 / 10 / 18 |
| [让 AI 帮我改稿，话还是我说的](../books/writing/outline.md) | `/root/writing` | `book/writing` | `37719e4` | [正文](../books/writing/index.html) | 8 / 8 / 17 |

三个子任务在同一条云任务下并行运行，使用 GPT-6.3 Astra 的持续模式，现已全部完成。主任务负责通读、统一阅读器、绘制封面、整合和验收。表中列的是验收时的版本，三个分支的正文与整合版一致。各自的首页只链接本分支的新书。此页在里程碑更新，最新变动见 Git 历史。

## 各书都核对了什么

- **编程**。同一张羽毛球报名表用了两个周六。浏览器分别打开过独立会话、同源标签和不同端口。用 SQLite 复现并发报名、重试、迁移和恢复。书中 11 幅图在本地模拟这些过程，不会把名字发到服务器。
- **做功课**。两套房住半年差 400 元，满八个月同为 27,200 元，住一年反向差 800 元。押金在签约当天和退房后的两笔账里分别处理。逐档核对租期、加价与现金上限，并查对《住房租赁条例》和 AI 迎合研究的原文。
- **改稿**。把周五发出的消息、海报上的日期和最后一封信放在一起校对。用 121 组样本检查逐字对照后能否还原原稿与改稿。读者粘贴的草稿只留在当前页面。

## 在整合版复查

- 在 Chromium 从原书首页进入系列书架，分别打开三本书。验证了目录、键盘查词、随文释义、按段续读和分书存储。禁用脚本时，正文、图注和释义仍可通读。禁用存储时，阅读不需要登录。
- 原书的实操实验台在右下角。检查过原书首页和八章正文的滚动定位、开合及键盘焦点。检查使用未配置密钥的本地服务，没有请求模型。
- 打印样张包含封面、可跳转的章目录、图注、页码和卷末词典。A4 下依次为 26、21、18 页，Letter 下为 28、23、19 页。浏览器、字体和打印选项会影响分页。
- 在 Chromium 桌面、窄屏和触控模拟下检查过，尚未在实体手机、Safari 和 Firefox 上验收。

在项目根目录运行 `python3 tests/check_books.py` 可用标准库核对图号、词条、章节和文件引用。开发环境如已装有 Python Playwright 和 Chromium，还可运行 `python3 tests/read_books.py`。它在本机临时端口上验证阅读路径和三本书的实际交互，结束时关闭服务。阅读本身无需安装这两项工具。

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
