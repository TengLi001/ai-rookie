# ai-rookie 新读本工作台

这三本书在同一会话下分别写作。此页在章节初稿、交互图、试读校对和合并时更新。分支上的已提交版本和未提交修改可在同一工作区查看。

| 读本 | 子任务 | Git 分支 | 进展 |
| --- | --- | --- | --- |
| AI 写好了我的第一个小工具 | `/root/vibe` | `book/vibe-coding` | 已拟 11 章，从两张报名截图写到第二个周六 |
| 和 AI 一起做功课 | `/root/decisions` | `book/decisions` | 已拟 8 章，从租房账单写到给新家办宽带 |
| 让 AI 帮我改稿，话还是我说的 | `/root/writing` | `book/writing` | 已拟 8 章，从给海报排版人的回复写到给邻居的短笺 |
| 共用阅读体验与审校 | `/root` | `explore/next-book-topics` | 已约定正文、图解与查词方式，正在制作公共阅读页 |

三个子任务均使用 GPT-6.3 Astra 的持续模式。任务名属于这次会话。各分支在本地独立工作区开发，整合时保留原书。

## 在当前云工作区看最新情况

```sh
git -C /workspace/ai-rookie worktree list
for book in vibe decisions writing
do
    folder="/workspace/ai-rookie-$book"
    git -C "$folder" status --short --branch --untracked-files=all
    git -C "$folder" log -1 --oneline -- "books/$book/"
done
```

各书的正文、实验和详细目录分别放在对应工作区的 `books/vibe/`、`books/decisions/`、`books/writing/`。尚在写作中的内容以文件为准。
