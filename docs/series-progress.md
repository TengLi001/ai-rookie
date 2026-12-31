# ai-rookie 系列读本进度

三本书都已完成第二轮校读，合计 27 章、29 幅随文交互图和 63 个词条。各书的正文从头到尾排在一页上。图里的初始数据、计算条件和结论也写进了正文。

| 读本 | 会话内子任务 | Git 分支 | 正文校读版本 | 章 / 图 / 词条 |
| --- | --- | --- | --- | --- |
| 用 AI 做第一个小工具 | `/root/vibe` | `book/vibe-coding` | `53bbee6` | 11 / 11 / 28 |
| 和 AI 一起做功课 | `/root/decisions` | `book/decisions` | `189ed9e` | 8 / 10 / 18 |
| 让 AI 帮我改稿 | `/root/writing` | `book/writing` | `8348066` | 8 / 8 / 17 |

三个子任务都使用 GPT-6.3 Astra 持续模式。主任务负责全书通读、改稿篇正文、封面、阅读器、整合与验收。表中列的是正文校读时的提交，封面和入口随后单独提交。最新记录见各分支的 Git 历史。

## 校读记录

- **编程**　从 AI 生成的网页预览讲到多人共用一份报名表。比较了两部设备和同一浏览器的两个标签页，在本机复现了请求乱序、并发报名、迁移和备份恢复。随文图解使用示例数据。
- **做功课**　按两份报价算半年、一年和签约当天的费用，逐档核对租期、现金预算、租金上调和宽带套餐。退押金的条文和 AI 迎合实验都附了原始出处。
- **改稿**　将书架简介与正文算例对读，继而修改一封给同事的信，保留提议、期限和时间估算的含义。逐字比较功能用多组样稿检查了添字、漏字、换行和标点。粘贴的文字只在当前页面处理。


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
