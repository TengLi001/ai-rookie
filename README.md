<div align="center">

# ai-rookie

### 从重度 AI 对话用户到生产级 AI Agent 工程师的交互式视觉读本

**Scrollytelling 滚动叙事 × 30+ 可调参视觉实验室 × 144 词条互动词典 × 2025–2026 LLM & Agent 前沿综述**

[![Chapters](https://img.shields.io/badge/课程体量-8_章_·_5_大阶段-1D4ED8?style=flat-square)](#完整课程地图)
[![Labs](https://img.shields.io/badge/交互实验-30+_实时可调实验室-0F766E?style=flat-square)](#视觉与交互实验一览)
[![Glossary](https://img.shields.io/badge/互动词典-144_词条点击即查-B45309?style=flat-square)](#四大体验设计)
[![Zero Build](https://img.shields.io/badge/运行依赖-零构建_·_HTML_%2B_Python_标准库-6D28D9?style=flat-square)](#快速开始与密钥配置)
[![License: MIT](https://img.shields.io/badge/License-MIT-44403C?style=flat-square)](LICENSE)

</div>

<p align="center">
  <img src="docs/screenshots/01-portal-glossary.png" alt="ai-rookie 暖白典藏杂志风首页与点击钉住术语小抄" width="100%" />
  <br />
  <sub>暖白典藏纸排版 · 循序渐进的视觉拆解 · 任意带虚线下划线的术语均可悬停预览、点击钉住或打开 144 词条全站搜索词典</sub>
</p>

---

## 为什么做 `ai-rookie`？

很多人每天都在用 Claude / ChatGPT 写方案、理逻辑、改代码，对大模型已经有极好的使用手感；但一旦想真正迈入 **AI 应用与 AI Agent 工程开发**，往往会在两类资料之间卡壳：

- **过于浅层的科普文章**：只讲宏观概念，不拆解工程真相，读完依然不知道系统底层怎么运作；
- **堆满术语的参考手册**：一上来就抛出 `HTTP / JSON / O(N²) / Logits / KV Cache / BM25 / MCP / GRPO`，缺少前因后果与直观建立，读起来既晦涩又割裂。

**`ai-rookie` 借鉴 Bartosz Ciechanowski 与 3Blue1Brown 的「一眼看透本质」交互式可视化理念**：
1. **由浅入深、讲清前因后果**：每一节都从熟悉的生活类比与真实工程问题切入，先亲手调参数看懂规律，再自然过渡到专业概念、数学直觉与落地代码。
2. **从工程实战一路延伸至前沿综述**：前 6 章系统拆解 AI 应用工程落地（无状态 API、上下文工程、企业级 RAG、ReAct/MCP Agent、Multi-Agent 编排、Evals 与可观测性）；第 7–8 章向深处延展至 **LLM 底层原理与 2025–2026 Agent 技术全景综述**，并落脚到系统设计实战白板与 30 天项目路线图。
3. **代码统一采用行业通用的 OpenAI SDK 标准**：`from openai import OpenAI` 配逐行中文白话注释——只需换一行 `base_url`，即可无缝直连 OpenAI、DeepSeek、通义千问、Kimi、vLLM 等主流兼容模型。

---

## 视觉与交互实验一览

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/03-rag-3d-universe.png" alt="Three.js 3D 语义向量宇宙与余弦阈值锥" width="100%" />
      <p align="center"><b>第 03 章 · 3D 语义向量光学视窗（Three.js）</b><br /><sub>先用 2D 语义坐标地图热身，再进入 3D 球面自由旋转、调 Top-K/阈值锥，亲眼看懂纯向量为何漏检 <code>ERR_4092</code></sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/02-harness-compaction.png" alt="120 轮 Harness 上下文外置与自动压缩模拟器" width="100%" />
      <p align="center"><b>第 02 章 · 120 轮 Harness 上下文工程实验室</b><br /><sub>亲手开启大文件外置卸载（Offloading）与 75% 结构化压缩，对比「第 28 轮爆仓」与「120 轮稳健呼吸」</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/04-codeact-benchmark.png" alt="CodeAct 沙盒编排 vs 传统逐次 JSON 工具调用" width="100%" />
      <p align="center"><b>第 04 章 · CodeAct vs 逐次工具调用对比</b><br /><sub>拖动数据量滑块，直观感受沙盒写代码编排如何把 62 轮往返压成 2 轮、直省 98% 上下文 Token</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/05-mcp-a2a-protocol.png" alt="MCP 纵向接工具与 A2A 横向连 Agent 协议全景" width="100%" />
      <p align="center"><b>第 05 章 · MCP × A2A 协议分工全景图</b><br /><sub>一张交互架构图彻底分清垂直工具总线（MCP）、隔离 Subagent 与跨系统水平协作（A2A）</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/06-llm-3d-attention.png" alt="Three.js 3D Transformer QKV 自注意力几何" width="100%" />
      <p align="center"><b>第 07 章 · 3D Transformer 自注意力与 RoPE 时钟</b><br /><sub>用「寻人启事 Q/K/V」直觉理解注意力，实时切换 <code>tired ↔ wide</code> 看指代光弧从 <code>animal</code> 跃迁到 <code>street</code></sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/07-llm-1m-kvcache.png" alt="1M 上下文 KV Cache 显存架构对比实验室" width="100%" />
      <p align="center"><b>第 07 章 · 1M 上下文 KV Cache 显存透视镜</b><br /><sub>调节上下文长度、并发量与精度，估算 MHA、GQA、MLA 与混合架构各要占多少 KV 显存</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/08-agent-whiteboard.png" alt="AI Agent 架构系统设计实战白板" width="88%" />
      <p align="center"><b>第 08 章 · AI 系统设计实战白板 + 28 节点 2022–2026 Agent 演进谱系</b><br /><sub>在 4 套真实企业业务场景中亲手拼装架构积木、调节 SLA / 预算 / 风控约束，实时获得架构评分与 6 维能力自测雷达</sub></p>
    </td>
  </tr>
</table>

---

## 完整课程地图

全书按 **「推理直觉 → 上下文与检索 → Agent 闭环 → 编排与生产 → 技术综述与系统设计」** 分为 5 个阶段、共 8 章：

| 阶段 | 章节 | 核心主题与代表性交互实验室 | 2025–2026 前沿扩展 |
| :--- | :--- | :--- | :--- |
| **Phase I · 打破黑盒** | **第 01 章**<br />`chapters/01-llm-engine.html` | 无状态 API 与 $O(N^2)$ 滚雪球账单、BPE Token 切分机、D3 Logits/Softmax/Temperature 采样轮盘、Prefill/Decode 与 Prompt Caching 物理模拟 | 投机解码（Speculative Decoding）实验、`reasoning_effort` 思考挡位、Vision Token 与 Realtime 语音 |
| **Phase I · 打破黑盒** | **第 02 章**<br />`chapters/02-prompt-context.html` | 128K 书桌内存模型、p5.js「Lost in the Middle」U 形注意力衰减模拟器、D3 四种长对话记忆策略沙盒、间接 Prompt Injection 攻防 | **Harness Engineering**、120 轮文件外置卸载（Offloading）+ 75% 自动压缩（Compaction）、推理模型 Prompt 心法 |
| **Phase II · 知识增强** | **第 03 章**<br />`chapters/03-rag-3d.html` | 2D 语义坐标热身、**Three.js 3D 语义向量宇宙**与纯向量盲区、切片边界破坏检测、D3 混合检索（BM25 + Dense → RRF → Cross-Encoder Rerank） | **Agentic RAG** 自主多步查证、视觉 PDF 直检（ColPali）、Late Chunking、企业级 Pre-Filtering ACL 权限隔离 |
| **Phase III · Agent 实战** | **第 04 章**<br />`chapters/04-agent-loop.html` | 拆解 Agent 30 行核心 While 循环（主厨↔传菜员模型）、Canvas ReAct 运行时沙盒（并发调用/报错自纠/熔断）、D3 MCP `M×N → M+N` 协议总线与 Skills 懒加载 | **CodeAct** 沙盒代码编排对比实验、Computer Use GUI Agent、沙盒/最小权限/防注入安全三道防线、MCP Apps |
| **Phase III · Agent 实战** | **第 05 章**<br />`chapters/05-workflows-multiagent.html` | D3 六种 Agentic 架构实时形变图谱、Canvas 复利误差定律（$p^N$）粒子物理模拟器、Durable Execution 状态机与断点审批回滚 | **MCP × A2A** 协议分工全景、Git Worktree 并行 Coding Swarm、Deep Research 与长程 Watchdog 蓝图 |
| **Phase IV · 生产落地** | **第 06 章**<br />`chapters/06-evals-production.html` | D3 OpenTelemetry Trace 瀑布图性能诊断、`pass@k` vs `pass^k` 可靠性鸿沟、LLM-as-a-Judge 混淆矩阵与 Cohen's $\kappa$ 校准、成本-延迟-质量 Pareto 前沿 | **Trajectory 轨迹评估**、线上 Bad Case 数据飞轮、旗舰到小模型**蒸馏（Distillation）**降本、PII 护栏与红队攻防 |
| **Phase V · 深度综述** | **第 07 章**<br />`chapters/07-llm-internals-survey.html` | **Three.js 3D 自注意力与 RoPE 时钟**、Chinchilla vs Test-Time Compute 双引擎扩展法则、GRPO 后训练分布塑形与 vLLM PagedAttention 显存解剖 | **1M 上下文 KV 显存实验室**（MHA/GQA/MLA/Hybrid SSM/NSA）、RLVR（ORM vs PRM）、合成数据蒸馏、PD 分离部署、**10 篇经典论文精读地图** |
| **Phase V · 综述与系统设计** | **第 08 章**<br />`chapters/08-agent-survey-interview.html` | 28 节点 2022–2026 Agent 技术演进谱系、4 大场景系统设计白板模拟器、工程进阶题库 + 6 维能力自测雷达、30 天实战项目路线图 | Wave 6 前沿（Agentic RL / Harness / A2A / Procedural Memory / VLA / Terminal-Bench / BrowseComp）、**The Bitter Lesson 边界**与工程实战表达 |

---

## 四大体验设计

- **144 词条互动术语系统**：文中所有带虚线下划线的技术术语均支持悬停预览、点击钉住卡片（含分类徽标、通俗释义、生活类比、直达精讲章节链接）；按 `/` 或点顶栏 **「术语词典」** 就能用中英文检索，并内置安全的正文首现自动标注器。
- **低单屏负载 + 分层深潜**：每章先立生活类比与因果脉络，把复杂数学推导与底层硬件细节收进可折叠的 **「进阶深潜」** 抽屉，顺滑建立直觉的同时保留完整工程深度。
- **逐行白话注释的通用工程代码**：所有代码示例均采用 OpenAI Python SDK 标准写法，并附带「30 秒架构导读 + 逐行中文注释」。
- **可选的「实操实验台」（Live AI Lab）**：启动内置零依赖 Python 代理后端后，顶栏的「实操实验台」会随章节切换实验（如第 1 章实测真实 SSE / TTFT / 原始报文、第 4 章真实跑通 Native Function Calling ReAct 闭环、第 6 章真实跑 LLM-as-a-Judge 评分等）。

---

## 快速开始与密钥配置

本项目**无需 `npm install`、无需打包构建、无需安装任何 Python 第三方依赖**（前端依赖与字体随仓库提供，详见 [静态资源说明](assets/vendor/README.md)，后端仅依赖 Python 3 标准库）。

### 方式一：零配置直接学习（无需 API Key）

全部 8 章正文、30+ 可视化交互实验室、144 词条词典、自测题与本地阅读进度均可**完全离线 / 免 Key 使用**：

```bash
git clone https://github.com/TengLi001/ai-rookie.git
cd ai-rookie
./start.sh
```

在浏览器打开 `http://127.0.0.1:8787` 即可开始学习。也可以直接运行 `python3 server.py --port 8787`。内置服务会拦截对本地密钥文件的访问。

读到一半关掉页面，下次用同一浏览器回到同一地址的首页，点「继续阅读」就能回到上次读到的小节。读完一章，可以自己点「标为已学」。阅读进度、自测结果和查过的词条只保存在当前浏览器里。

---

### 方式二：本地启用「实操实验台」（配置自己的 API Key）

如果你想在顶栏「实操实验台」里调用真实大模型，请在服务端配置 OpenAI API Key（**密钥仅在服务端读取，绝不会下发到浏览器前端**）：

#### 1. 配置 API Key（任选一种方式）

```bash
# 方式 A（推荐）：通过环境变量传入
export OPENAI_API_KEY="sk-your-openai-api-key"

# 方式 B：在项目根目录新建 openai-api-key 文件（单行写入 Key，已被 .gitignore 自动忽略）
printf 'sk-your-openai-api-key' > openai-api-key
```

> **接入其他 OpenAI 兼容服务（DeepSeek / 通义千问 / Kimi / OpenRouter / vLLM）**：
> 编辑 `server.py` 顶部的 `OPENAI_CHAT_URL` 与 `MODELS_CONFIG`（替换为对应服务商的接口地址与模型 ID 即可，前端无需改动）。

#### 2. 设置自己的实验台解锁口令

实验台默认需要口令。自己部署时，先在启动服务的终端里设置 `LAB_PASSWORDS`（多个口令用英文逗号分隔）。多人共享时请使用独立口令，并把下面的示例值换成自己的随机值。

```bash
export LAB_PASSWORDS="your-passcode-1,your-passcode-2"
export LAB_SESSION_SECRET="replace-with-a-random-32-byte-secret"
```

#### 3. 启动本地服务

```bash
./start.sh
# 或指定端口运行：
python3 server.py --port 8787
```

浏览器访问 `http://127.0.0.1:8787`，点开顶栏 **「实操实验台」** 输入你设置的口令即可体验真实流式调用与 Tool Calling 闭环实验。

---

### 方式三：自行部署到 Docker / Google Cloud Run

仓库已内置轻量级 `Dockerfile`（基于 `python:3.12-slim`）与 `.dockerignore`（自动排除密钥与本地截图）：

```bash
# 本地 Docker 运行示例
docker build -t ai-rookie .
docker run -p 8080:8080 \
  -e PORT=8080 \
  -e OPENAI_API_KEY="sk-your-api-key" \
  -e LAB_PASSWORDS="your-passcode" \
  -e LAB_SESSION_SECRET="$(openssl rand -hex 32)" \
  ai-rookie
```

部署到 Google Cloud Run 示例（请替换为你的 GCP 项目与真实环境变量）：

```bash
gcloud run deploy ai-rookie \
  --source . \
  --region us-west1 \
  --allow-unauthenticated \
  --port 8080 \
  --min-instances 0 \
  --max-instances 3 \
  --memory 256Mi \
  --set-env-vars "OPENAI_API_KEY=sk-your-api-key,LAB_PASSWORDS=your-passcode,LAB_SESSION_SECRET=$(openssl rand -hex 32)"
```

---

## 目录结构

`.gitignore` 与 `.dockerignore` 默认已排除本地密钥文件（`openai-api-key*`、`*.textClipping`、`.env*`），放心提交与部署。

```text
ai-rookie/
├── index.html                           # 暖白典藏首页门户、图 0.1 五层解剖与 4 词热身
├── assets/
│   ├── cover.js / portal.css            # 首页封面图和目录排版
│   ├── mark.svg / plates/               # 站点图标和八章插图
│   ├── vendor/                          # 随书附带的前端库、字体、样式和许可
│   ├── styles.css                       # 科学出版物排版体系、浅色 Tweakpane 与弹窗样式
│   ├── scrolly-core.js                  # ScrollTrigger 控制器、144 词条词典与自动标注器
│   └── live-lab.js                      # 实操实验台抽屉与口令解锁 UI
├── chapters/
│   ├── 01-llm-engine.html               # 第 01 章：无状态推理引擎、采样与投机解码
│   ├── 02-prompt-context.html           # 第 02 章：上下文工程、注意力衰减与 Harness
│   ├── 03-rag-3d.html                   # 第 03 章：2D/3D 语义向量空间与企业级 RAG
│   ├── 04-agent-loop.html               # 第 04 章：Function Calling、ReAct、MCP 与 CodeAct
│   ├── 05-workflows-multiagent.html     # 第 05 章：Workflow 状态机、多智能体与 A2A
│   ├── 06-evals-production.html         # 第 06 章：Trace、pass^k、Trajectory Evals 与飞轮
│   ├── 07-llm-internals-survey.html     # 第 07 章：3D 注意力、MLA/SSM、RLVR 与推理综述
│   └── 08-agent-survey-interview.html   # 第 08 章：28 节点 Agent 演进谱系与系统设计白板
├── docs/screenshots/                    # README 展示截图
├── server.py                            # 零依赖 Python 静态服务 + 口令保护 OpenAI 代理
├── start.sh                             # 本地一键启动脚本
├── Dockerfile                           # 轻量级容器部署定义
├── .dockerignore                        # 严格排除密钥与本地截图
├── .gitignore                           # 严格排除密钥与缓存文件
└── LICENSE                              # MIT 开源协议
```

---

## License

本项目采用 [MIT License](LICENSE) 开源协议。
