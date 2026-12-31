# ai-rookie 系列读本进度

三个写作子任务均已完成首版，共 27 章、29 幅随文交互图和 63 个词条。每本书从第一章到最后一章都在同一页。图旁边写清了默认条件和结论，一直往下读就能跟上。

| 读本 | 子任务 | Git 分支 | 正文校读版本 | 章 / 图 / 词条 |
| --- | --- | --- | --- | --- |
| AI 写好了我的第一个小工具 | `/root/vibe` | `book/vibe-coding` | `36e423a` | 11 / 11 / 28 |
| 和 AI 一起做功课 | `/root/decisions` | `book/decisions` | `c626eb5` | 8 / 10 / 18 |
| 让 AI 帮我改稿，话还是我说的 | `/root/writing` | `book/writing` | `207fbc5` | 8 / 8 / 17 |

三项工作都由同一次会话中的 GPT-6.3 Astra 子任务以持续模式完成。上表的子任务名用于在会话中辨认分工，Git 提交保留了正文、插图和校读的历史。表中的版本指向各书正文，随后更新的公共样式和入口另有提交。这份文件随里程碑手工更新。

## 各书都核对了什么

- **编程**。同一张羽毛球报名表用了两个周六。浏览器分别打开过独立会话、同源标签和不同端口。用 SQLite 复现并发报名、重试、迁移和恢复。书中 11 幅图在本地模拟这些过程，不会把名字发到服务器。
- **做功课**。两套房住半年差 400 元，满八个月同为 27,200 元，住一年反向差 800 元。押金在签约当天和退房后的两笔账里分别处理。逐档核对租期、加价与现金上限，并查对《住房租赁条例》和 AI 迎合研究的原文。
- **改稿**。把周五发出的消息、海报上的日期和最后一封信放在一起校对。用 121 组样本检查逐字对照后能否还原原稿与改稿。读者粘贴的草稿只留在当前页面。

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

用仓库自带的 `./start.sh` 即可阅读。三本书分别位于 `/books/vibe/`、`/books/decisions/`、`/books/writing/`。也可直接打开当前分支内的 `books/相应目录/index.html`。阅读无需 API 密钥。
