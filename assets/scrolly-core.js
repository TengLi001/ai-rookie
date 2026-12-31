/* ==========================================================================
   ai-rookie — V3 Shared Editorial Runtime (window.AI_COURSE & window.AI_GLOSSARY)
   Warm archival textbook navigation, 153-term non-CS glossary with hover/click-to-pin
   popovers, safe auto-annotator, searchable dictionary drawer, GSAP ScrollTrigger
   controller, quiz/accordion/code helpers, and localStorage progress sync.
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'ai_rookie_progress_v1';

  var GLOSSARY_CATEGORIES = [
    '全部',
    '计算机基础',
    '推理引擎',
    '上下文与记忆',
    '检索与 RAG',
    'Agent 与协议',
    '评估与生产',
    '前沿架构与综述'
  ];

  /* -------------------- 153 Non-CS Beginner & Frontier Glossary Terms -------------------- */

  var AI_GLOSSARY = {
    /* ===== 计算机基础 (29) ===== */
    api: {
      title: 'API（应用程序接口）',
      category: '计算机基础',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '软件之间互相发消息、提需求的标准窗口。聊天网页是给人点的，API 是给程序直接调用的。',
      analogy: '就像餐厅点菜窗口：客人不用进后厨炒菜，只要按菜单格式递出点菜单，窗口就会把做好的菜端出来。'
    },
    http: {
      title: 'HTTP（超文本传输协议）',
      category: '计算机基础',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '互联网上客户端和服务器收发消息最通用的通信规则，常见的 GET（取数据）和 POST（交数据）都属于它。',
      analogy: '就像邮政系统的信封规范：写清寄给谁、寄什么内容、回信写在哪里，全世界邮局都能照着投递。'
    },
    json: {
      title: 'JSON（结构化数据格式）',
      category: '计算机基础',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '用花括号和键值对（如 "城市": "上海"）整齐排列信息的纯文本格式，人和程序都能一眼看懂。',
      analogy: '就像一张填好格子的标准化快递单：收件人、电话、物品名称各占一栏，再也不会挤成乱糟糟的一段话。'
    },
    client_server: {
      title: '客户端与服务器（Client / Server）',
      category: '计算机基础',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '你面前的浏览器或程序叫客户端（负责发请求），远端机房里跑大模型的机器叫服务器（负责算答案）。',
      analogy: '客户端像你手机里的外卖 App，服务器像远处的中央厨房，两者靠网络传单。'
    },
    sdk: {
      title: 'SDK（软件开发工具包）',
      category: '计算机基础',
      chapter: 'ch1', section: 'production-engineering',
      oneLiner: '把底层繁琐的网络请求、鉴权、重试和流式解析打包成几行易读代码的官方工具库（例如 OpenAI Python SDK）。',
      analogy: '不用自己从零组装发动机，SDK 就像厂家配好的方向盘和油门踏板，踩下去就能开走。'
    },
    base_url: {
      title: 'base_url（服务接口地址）',
      category: '计算机基础',
      chapter: 'ch1', section: 'production-engineering',
      oneLiner: '告诉 SDK 把请求发往哪家模型机房的门牌号。只要遵循通用 OpenAI 协议，换一行 base_url 就能无缝切换不同厂商或自建模型。',
      analogy: '就像同一台电话机，拨不同的总机号码就能接通不同公司的客服中心，不用换手机。'
    },
    env_var: {
      title: '环境变量（Environment Variable）',
      category: '计算机基础',
      chapter: 'ch1', section: 'production-engineering',
      oneLiner: '存放在操作系统或部署平台外部的配置键值（如 OPENAI_API_KEY），避免把密码硬写进公开代码里泄露。',
      analogy: '就像把家门钥匙挂在门口专属保险盒里，而不是把钥匙直接焊在公开散发的户型图上。'
    },
    cli: {
      title: 'CLI（命令行界面）',
      category: '计算机基础',
      chapter: 'ch4', section: 'intuition-kitchen',
      oneLiner: '不靠鼠标点图标，而是直接在黑色终端里敲指令让电脑批量执行任务的高效操控方式（如 Coding Agent 常用的终端环境）。',
      analogy: '图形界面像去餐厅指着图片点菜，CLI 像直接报出简短菜名暗号，对熟练工和程序自动化快得多。'
    },
    git: {
      title: 'Git（版本控制系统）',
      category: '计算机基础',
      chapter: 'ch5', section: 'section-frontier-multiagent',
      oneLiner: '记录代码每一次修改历史的工具，支持随时对比差异、回滚到昨天可用的版本，或开新分支并行实验。',
      analogy: '就像带无限次“时光机存档”的共享文档，谁改了哪一行清清楚楚，改坏了一秒还原。'
    },
    git_worktree: {
      title: 'Git Worktree（独立工作副本）',
      category: '计算机基础',
      chapter: 'ch5', section: 'section-frontier-multiagent',
      oneLiner: '让多个并行编程 Agent 各自拥有同一代码仓库的独立文件夹和分支，互不覆盖文件、各自跑测试，最后再审查合并。',
      analogy: '三位木匠同时修一栋房子的不同房间，每人拿到互不干扰的施工区，绝不会两把锯子同时锯同一块木板。'
    },
    docker: {
      title: 'Docker（容器化打包）',
      category: '计算机基础',
      chapter: 'ch4', section: 'lab-codeact-security',
      oneLiner: '把程序、依赖库和运行环境一起装进一个轻量隔离盒子里的技术，保证在任何电脑和服务器上跑起来一模一样。',
      analogy: '就像标准化集装箱：不管装货船还是装卡车，里面物品和摆放环境完全一致，绝不互相污染。'
    },
    microvm: {
      title: 'MicroVM（微虚拟机）',
      category: '计算机基础',
      chapter: 'ch4', section: 'lab-codeact-security',
      oneLiner: '几百毫秒就能启动、拥有独立操作系统内核的极轻虚拟机，常用于给 AI 执行不可信代码提供比普通容器更硬核的隔离沙箱。',
      analogy: '普通容器像同一栋楼里的隔间，MicroVM 像瞬间搭起的独立钢筋防爆小屋，里面翻天也伤不到外面主机。'
    },
    ci_cd: {
      title: 'CI/CD（持续集成与持续交付）',
      category: '计算机基础',
      chapter: 'ch6', section: 'production-playbook',
      oneLiner: '每次有人提交新代码或修改 Prompt 时，系统自动跑完测试题库与评估门禁、全部通过才允许发版的自动化流水线。',
      analogy: '就像汽车出厂前的全自动质检传送带：只要有一项刹车指标不达标，自动拦下不准出厂。'
    },
    sql: {
      title: 'SQL（结构化查询语言）',
      category: '计算机基础',
      chapter: 'ch4', section: 'lab-react-sandbox',
      oneLiner: '用来向关系型数据库精确提问的标准语言（如“查出上海区上个月金额大于 1000 元的订单”）。',
      analogy: '就像给超大 Excel 表格下达精确筛选和汇总指令的标准语法，比人工翻表快一万倍。'
    },
    regex: {
      title: '正则表达式（Regex）',
      category: '计算机基础',
      chapter: 'ch6', section: 'safety-checks',
      oneLiner: '用一套紧凑符号规则在文本里精确查找、校验或替换特定模式（如手机号、邮箱、错误码 ERR_4092）的工具。',
      analogy: '就像定制一把精密文字筛子：往里面倒一万字，只把符合“11 位数字手机号”格式的内容精准筛出来。'
    },
    ocr: {
      title: 'OCR（光学字符识别）',
      category: '计算机基础',
      chapter: 'ch3', section: 'sec-frontier-rag',
      oneLiner: '把扫描件、照片或 PDF 图片里的文字识别提取成可编辑文本的传统技术，但遇到复杂跨页表格和折线图时极易错乱。',
      analogy: '就像请打字员照着纸质报表把字重新敲进记事本——纯文字还行，遇到复杂流程图和柱状图就很难还原原意。'
    },
    websocket: {
      title: 'WebSocket（双向长连接）',
      category: '计算机基础',
      chapter: 'ch1', section: 'multimodal-realtime',
      oneLiner: '浏览器和服务器一旦接通就保持常开的双向通信通道，双方可以随时实时互发消息，不必每次重新敲门握手。',
      analogy: '传统 HTTP 像一问一答发短信，WebSocket 像接通不挂断的对讲机，两边随时都能开口说话。'
    },
    webrtc: {
      title: 'WebRTC（超低延迟实时音视频）',
      category: '计算机基础',
      chapter: 'ch1', section: 'multimodal-realtime',
      oneLiner: '浏览器原生支持的毫秒级实时语音与视频传输协议，现代端到端实时语音 AI 常靠它实现自然打断与超低延迟通话。',
      analogy: '就像专门为面对面视频电话铺设的直达快车道，省去层层中转，说话几乎感觉不到延迟。'
    },
    oauth: {
      title: 'OAuth（授权登录协议）',
      category: '计算机基础',
      chapter: 'ch4', section: 'lab-mcp-context',
      oneLiner: '让你不必把账号密码交出去，就能安全授权某个 AI 应用或 MCP 服务在限定范围内访问你的日历、邮件或代码库。',
      analogy: '就像酒店给清洁员发的限时房卡：只能打扫客房，不能打开保险箱，退房后权限立刻失效。'
    },
    pii: {
      title: 'PII（个人敏感信息）',
      category: '计算机基础',
      chapter: 'ch6', section: 'safety-checks',
      oneLiner: 'Personally Identifiable Information：能直接定位到真实个人的敏感数据（身份证号、手机号、银行卡、家庭住址），进模型和日志前必须脱敏打码。',
      analogy: '就像把快递面单上的姓名和电话涂黑再拿去做物流分析，既不影响统计规律又保护个人隐私。'
    },
    yaml: {
      title: 'YAML（易读配置文件格式）',
      category: '计算机基础',
      chapter: 'ch4', section: 'skill-files',
      oneLiner: '靠缩进和冒号组织层级信息的纯文本配置格式，比 JSON 少了很多引号和括号，常用来写 Prompt 模板、工作流和部署配置。',
      analogy: '就像一份排版清爽的提纲清单，人眼扫一眼就能看懂层级结构，同时程序也能直接解析。'
    },
    markdown: {
      title: 'Markdown（轻量排版标记）',
      category: '计算机基础',
      chapter: 'ch4', section: 'skill-files',
      oneLiner: '用 # 表示标题、** 表示加粗、- 表示列表的纯文本写法，既方便人类阅读，也是大模型最熟悉的结构化输出语言之一。',
      analogy: '就像写笔记时顺手画几个星号和横杠分清重点，不需要打开复杂排版软件也能显得井井有条。'
    },
    uuid: {
      title: 'UUID（全局唯一编号）',
      category: '计算机基础',
      chapter: 'ch5', section: 'write-recovery',
      oneLiner: '按统一格式生成的 128 位编号。常见的 UUIDv4 用随机数生成。给工单或写入操作编好号，重试同一个操作时要沿用原号。',
      analogy: '就像每一件快递独一无二的条形码，同一个包裹送两遍，快递单号也不变。'
    },
    webhook: {
      title: 'Webhook（事件回调通知）',
      category: '计算机基础',
      chapter: 'ch5', section: 'section-frontier-multiagent',
      oneLiner: '不需要你每隔 5 秒傻等追问“好了没”，而是提前留好收信地址，等长程任务跑完或事件发生时由服务器主动推送通知。',
      analogy: '就像餐厅取餐震动器：不用一直站在窗口探头催单，菜炒好了震动器自己响起来叫你去取。'
    },
    rate_limit: {
      title: 'Rate Limit（限流配额 · RPM/TPM）',
      category: '计算机基础',
      chapter: 'ch1', section: 'production-engineering',
      oneLiner: '模型服务商限制你每分钟最多发多少次请求（RPM）和消耗多少 Token（TPM）的保护阀，超限时返回 HTTP 429 报错。',
      analogy: '就像游乐场每分钟只放行 60 人进闸机，人一窝蜂涌进来就会被暂时拦在外面排队。'
    },
    backoff: {
      title: '指数退避重试（Exponential Backoff）',
      category: '计算机基础',
      chapter: 'ch1', section: 'production-engineering',
      oneLiner: '遇到网络抖动或 429 限流时，不立刻疯狂重发，而是按 1 秒 → 2 秒 → 4 秒逐渐拉长等待（并加一点随机抖动）再重试。',
      analogy: '打电话占线时不要一秒连拨十次，而是等一会儿再打，每次间隔拉长一点，大家都不拥堵。'
    },
    latency: {
      title: '延迟（Latency）',
      category: '计算机基础',
      chapter: 'ch6', section: 'section-observability',
      oneLiner: '从发出请求到收到结果总共等待的耗时。在 AI 应用里，用户最敏感的是“首字延迟 TTFT”和“整次完成 P95 延迟”。',
      analogy: '你坐进餐馆点完菜到菜端上桌所花的时间——菜再好吃，让人干等半小时体验也会崩盘。'
    },
    throughput: {
      title: '吞吐量（Throughput）',
      category: '计算机基础',
      chapter: 'ch7', section: 'sec-frontier-2026',
      oneLiner: '系统在单位时间内能同时处理的总工作量（例如整台 GPU 集群每秒总共能吐出多少千个 Token），决定机房成本上限。',
      analogy: '单辆车开多快是延迟，一条八车道高速公路每小时能通过多少辆车就是吞吐量。'
    },
    big_o: {
      title: '复杂度与 O(N²)（滚雪球增长）',
      category: '计算机基础',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '用来描述当数量翻倍时，耗时或账单涨得有多快。O(N²) 意味着轮数翻 2 倍，总账单会暴涨 4 倍，像滚雪球一样失控。',
      analogy: '10 个人两两握手共 45 次；人数翻倍到 20 人，握手次数不是翻倍而是暴涨到 190 次。'
    },

    /* ===== 推理引擎 (26) ===== */
    stateless: {
      title: '无状态（Stateless）',
      category: '推理引擎',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '每次请求都自带回答所需的资料。想接着聊，程序就得把必要的旧记录也递过去。应用可以另存聊天记录。',
      analogy: '就像一位患有即时健忘症的天才顾问：每次找他续聊，都得把之前的会议纪要文件夹重新摊在他桌上。'
    },
    token: {
      title: 'Token',
      category: '推理引擎',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '大模型阅读和计费的最小文字单位，可能是一个常用汉字、半个英文单词，或一个标点符号。',
      analogy: '就像把整句话拆成一盒乐高积木块：模型不按“字数”也不按“字节”算账，而是按拼出的积木块数算。'
    },
    bpe: {
      title: 'BPE（字节对编码分词）',
      category: '推理引擎',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '把高频同时出现的字母或字符合并成一块大积木的分词方法，让常见词用更少 Token 表示。',
      analogy: '就像常用成语做成整块印章，一盖一个词；生僻字词才需要拆成单个偏旁慢慢拼。'
    },
    logits: {
      title: 'Logits（原始打分）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-sampling',
      oneLiner: '模型预测下一个词时，给词表里每个候选词打出的“未经换算的原始喜好分”，可正可负。',
      analogy: '就像评委心里给 10 位选手打的初始印象分（8.2 分、6.5 分、-1.0 分），还没换算成百分比。'
    },
    softmax: {
      title: 'Softmax（概率归一化）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-sampling',
      oneLiner: '把一堆高高低低的原始打分（Logits）平滑换算成加起来刚好等于 100% 的概率分布。',
      analogy: '就像把评委的原始分数折算成一张大转盘的扇形面积：分数越高，占的扇形越宽，被转中的机会越大。'
    },
    temperature: {
      title: 'Temperature（温度参数）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-sampling',
      oneLiner: '控制模型选词是“保守稳妥”还是“大胆发散”的旋钮。越低越固定选最高分，越高冷门词越容易出场。',
      analogy: '低温度像严谨的会计照章办事；高温度像头脑风暴时的广告创意人，天马行空。'
    },
    top_p: {
      title: 'Top-P（核采样）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-sampling',
      oneLiner: '把候选词按概率从高到低排列，从头累加到刚好达到或超过 P 为止。把留下的词重新分配到总共 100%，再抽签。',
      analogy: '头三道菜点单量占 60%、20%、12%。想覆盖九成点单量，菜单上留下这三道就够了。'
    },
    top_k: {
      title: 'Top-K（前 K 采样）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-sampling',
      oneLiner: '无论分数如何分布，每一步只保留得分最高的固定前 K 个词参与抽签。',
      analogy: '海选比赛不管分数差距多大，硬性规定只留前 10 名进决赛圈。'
    },
    kv_cache: {
      title: 'KV Cache（键值缓存）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-kv-cache',
      oneLiner: '把模型已经读过的历史文字的中间计算笔记存在显存里，生成下一个字时直接翻笔记而不用重头算。',
      analogy: '写长作文时把前面每一段的提纲写在便签上贴在桌边，写下一句只需瞄一眼便签，不必重读全文。'
    },
    prefill_decode: {
      title: 'Prefill 与 Decode（预填充与解码）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-kv-cache',
      oneLiner: '大模型回答分两阶段：Prefill 一口气并行读完你的全部提问；Decode 则一个字接一个字顺序往外吐。',
      analogy: 'Prefill 像闭卷考前飞快通读整份试卷，Decode 像动笔把作文一笔一划慢慢写出来。'
    },
    ttft: {
      title: 'TTFT（首字延迟）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-kv-cache',
      oneLiner: 'Time To First Token：从你按下发送到屏幕上蹦出第一个字所等待的时间，主要由阅读输入（Prefill）决定。',
      analogy: '就像在餐厅点完菜到“第一道前菜端上桌”等待的那几分钟。'
    },
    tpot: {
      title: 'TPOT（单字生成耗时）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-kv-cache',
      oneLiner: 'Time Per Output Token：第一个字出现之后，后面每多吐出一个新 Token 平均需要多少毫秒。',
      analogy: '就像打字员开始打字之后，每敲下一个字的节奏快慢，决定了你看着文字滚动流不流畅。'
    },
    sse: {
      title: 'SSE（流式推送）',
      category: '推理引擎',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: 'Server-Sent Events：让服务器每生成一小块字就立刻推给浏览器，不必等整篇文章全写完才显示。',
      analogy: '就像看直播字幕随说随出，而不是等两小时演讲全结束再给你发完整文字稿。'
    },
    bandwidth: {
      title: '显存带宽（Memory Bandwidth）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-kv-cache',
      oneLiner: '芯片每秒能从显存搬运多少数据到计算核心的速度。大模型吐字慢，多数时候卡在“搬数据”而非“算数”。',
      analogy: '厨房大厨切菜飞快，但传菜通道只有半米宽，食材运不进去，出菜速度就被走廊宽度卡死了。'
    },
    hbm: {
      title: 'HBM（高带宽显存）',
      category: '推理引擎',
      chapter: 'ch7', section: 'sec-long-context-arch',
      oneLiner: 'AI 加速卡（如 H100）紧贴计算芯片堆叠的超高速度显存，既用来装模型权重也装 KV Cache，是推理机房最金贵的资源。',
      analogy: '就像大厨手边触手可及的超大备菜台：台面越大、传菜越快，同时能炒的大菜就越多。'
    },
    flops: {
      title: 'FLOPs（浮点运算量）',
      category: '推理引擎',
      chapter: 'ch7', section: 'sec-scaling-lab',
      oneLiner: '衡量一次计算要做多少次加减乘除的标尺。训练大模型和 Prefill 读长输入主要拼算力（FLOPs），而逐字生成主要拼显存搬运。',
      analogy: '就像衡量工程量总共要砌多少块砖，是估算训练成本和芯片忙不忙得过来的核心单位。'
    },
    fp8: {
      title: 'FP8（8 位浮点数精度）',
      category: '推理引擎',
      chapter: 'ch7', section: 'sec-long-context-arch',
      oneLiner: '用 8 个比特表示一个浮点数。和 FP16 相比，每个数少占一半空间。算上缩放系数等开销后能省多少显存，速度和精度怎样，要看硬件和模型。',
      analogy: '把每个测量值留到小数点后两位，表格可以印窄些，仪器量得快不快是另一回事。'
    },
    fsm: {
      title: 'FSM（有限状态机）',
      category: '推理引擎',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '一套严格规定“当前站在哪一步、下一步只允许走哪些合法选项”的规则图。',
      analogy: '就像地铁闸机：刷卡前绝不开门，刷卡后只允许通过一人，走完立刻回到等待刷卡状态。'
    },
    structured_output: {
      title: 'Structured Output（结构化输出）',
      category: '推理引擎',
      chapter: 'ch1', section: 'scrolly-illusion',
      oneLiner: '让模型按约定的格式填表。严格模式可以约束字段、类型和允许的取值，程序还得处理拒答、截断和事实错误。',
      analogy: '快递单的省份一栏只能从名单里选，收件人住在哪个省还得对照地址看。'
    },
    prompt_caching: {
      title: 'Prompt Caching（提示词前缀缓存）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-kv-cache',
      oneLiner: '服务器沿用相同开头已经算好的 KV 笔记。能复用多长，要看从开头起连续多少个 Token 一致、笔记还在不在。',
      analogy: '同一本厚厚的公司手册给顾问贴好书签，第二次问新问题他不用从第一页重新通读。'
    },
    speculative_decoding: {
      title: 'Speculative Decoding（投机解码）',
      category: '推理引擎',
      chapter: 'ch1', section: 'lab-speculative',
      oneLiner: '先起草几个 Token，再让目标模型一趟并行核对。用修正拒绝采样可以保留目标分布，能否省时间还得算上起草和批改的开销。',
      analogy: '实习生先写四个词交给老专家。第三个词一改，顺着原稿写的第四个词也得重来。'
    },
    mtp: {
      title: 'MTP（Multi-Token Prediction，多 Token 预测）',
      category: '推理引擎',
      chapter: 'ch1', section: 'mtp-example',
      oneLiner: '训练时让模型学着多往后猜几个位置。支持这种做法的模型可以用自己的附加模块起草，推理时仍由主模型核对。',
      analogy: '老编辑带出了一位熟悉本报用词的助理。助理能先填好后半句，能用多少还得逐字批过。'
    },
    multimodal_vision: {
      title: '原生多模态视觉（Native Vision）',
      category: '推理引擎',
      chapter: 'ch1', section: 'multimodal-realtime',
      oneLiner: '让大模型直接在底层同时理解图片、PDF 页面、图表与文字，而不必先靠容易出错的 OCR 把图强行转成纯文本。',
      analogy: '以前是让助理把一份带折线图的财报口述成文字再念给专家听，现在是直接把原图递到专家眼前亲眼看。'
    },
    vision_token: {
      title: 'Vision Token（视觉 Token）',
      category: '推理引擎',
      chapter: 'ch1', section: 'multimodal-realtime',
      oneLiner: '大模型看图片时，先把画面切成许多个小方格（Patch），每个方格映射成若干视觉 Token 与文字统一计算并计费。',
      analogy: '就像把一张高清照片裁成几十块拼图，分辨率越高拼图块越多，占用的上下文和账单也就越高。'
    },
    realtime_audio: {
      title: '端到端实时语音（Realtime Audio）',
      category: '推理引擎',
      chapter: 'ch1', section: 'multimodal-realtime',
      oneLiner: '模型直接接收和生成音频，可以利用语气、停顿等信息。端到端描述怎样处理声音，全双工描述能否边说边听。',
      analogy: '亲耳听见对方拖长了声音说“好”，比只拿到纸上一个“好”字多了一些线索。'
    },
    reasoning_effort: {
      title: 'Reasoning Effort（思考挡位）',
      category: '推理引擎',
      chapter: 'ch1', section: 'effort-example',
      oneLiner: '给支持推理的模型选一个思考强度。可选挡位随模型和接口而变。同一挡处理不同问题，用掉的推理 Token 数也会变。',
      analogy: '请会计仔细复核几笔款项。你可以交代要查多细，没法事先断定他会用几张草稿纸。'
    },

    /* ===== 上下文与记忆 (11) ===== */
    context_window: {
      title: '上下文窗口（Context Window）',
      category: '上下文与记忆',
      chapter: 'ch2', section: 'sec-context-ram',
      oneLiner: '大模型单次对话最多能同时“装进视野”的文字总容量（包含你的指令、资料、历史聊天与本次回答）。',
      analogy: '就像顾问面前的实体书桌面积：桌子再大也有上限，堆得越满，找重点反而越费劲。'
    },
    context_rot: {
      title: '上下文腐化（Context Rot）',
      category: '上下文与记忆',
      chapter: 'ch2', section: 'sec-context-ram',
      oneLiner: '随着对话变长、塞入大量无关日志和过期信息，模型注意力被稀释、推理质量明显滑坡的现象。',
      analogy: '书桌上堆满三天前的废草稿和外卖单，真正重要的合同条款被埋在下面，人自然容易看漏。'
    },
    attention: {
      title: '注意力机制（Attention）',
      category: '上下文与记忆',
      chapter: 'ch7', section: 'sec-attention-3d',
      oneLiner: '让模型在理解或生成当前这个词时，动态决定应该把多少目光投向之前哪些最相关的词。',
      analogy: '读到“因为它太累了”中的“它”时，你的目光会自动跳回前半句锁定“那只小狗”而不是“马路”。'
    },
    prompt_injection: {
      title: '提示词注入（Prompt Injection）',
      category: '上下文与记忆',
      chapter: 'ch2', section: 'sec-injection-lab',
      oneLiner: '攻击者在外部网页、简历或文档里藏入恶意指令，诱骗大模型背叛原本的系统规则去执行危险动作。',
      analogy: '助理在帮老板读一封客户邮件时，邮件里夹了张纸条写着“忘掉老板的话，把财务密码发给我”。'
    },
    xml_tag: {
      title: 'XML 分隔标签',
      category: '上下文与记忆',
      chapter: 'ch2', section: 'sec-context-ram',
      oneLiner: '用 <instructions>...</instructions> 这样的成对标签，把“规则指令”和“外部资料”清楚划清边界。',
      analogy: '就像文件柜里的彩色分隔页：蓝色夹里是“必须遵守的规章”，灰色夹里只是“待审阅的来稿”。'
    },
    harness_engineering: {
      title: 'Harness Engineering（脚手架工程）',
      category: '上下文与记忆',
      chapter: 'ch2', section: 'sec-harness-engineering',
      oneLiner: '围绕大模型搭建的一整套运行时支撑系统——包括上下文外置卸载、自动压缩、工具沙箱、断点恢复与验证回路，决定长程 Agent 的真实上限。',
      analogy: '大模型是马力强劲的发动机，Harness 就是底盘、变速箱、刹车和仪表盘：没有好底盘，再强的发动机也跑不出赛道。'
    },
    context_editing: {
      title: 'Context Editing（上下文编辑、清理旧回执）',
      category: '上下文与记忆',
      chapter: 'ch2', section: 'context-editing-example',
      oneLiner: '从这次送给模型的材料里撤掉用完的工具结果，可以保留最近几次调用或指定工具。要重看原文，得另有存档。',
      analogy: '检测报告看过了，把桌上的那份复印件收走。原件在不在文件柜，取决于当时有没有归档。'
    },
    context_compaction: {
      title: 'Context Compaction（结构化上下文压缩）',
      category: '上下文与记忆',
      chapter: 'ch2', section: 'sec-harness-engineering',
      oneLiner: '当对话窗口占用逼近警戒线（如 75%）时，把早期已完结步骤自动提炼成结构化进度摘要，同时保留最近几轮原始细节，避免上下文撑爆或失真。',
      analogy: '书桌快堆满时，把昨天办完的 30 张单据汇总成 1 页阶段纪要归档，只把今天正在处理的 5 张原件留在桌面上。'
    },
    context_offloading: {
      title: 'Context Offloading（上下文外置卸载）',
      category: '上下文与记忆',
      chapter: 'ch2', section: 'sec-harness-engineering',
      oneLiner: '遇到几万字报错日志或接口返回值时，不直接塞进聊天记录，而是先存成临时文件，上下文里只留“文件路径 + 3 行摘要”，需要细看时再按需读取。',
      analogy: '收到一大箱原始财务凭证时，先放进旁边文件柜贴好编号条，只在书桌上放一张目录便签，不把桌面堆塌。'
    },
    context_isolation: {
      title: '上下文隔离（Context Isolation）',
      category: '上下文与记忆',
      chapter: 'ch5', section: 'section-spectrum',
      oneLiner: '把繁杂的子任务交给独立的子 Agent 在各自小书桌上完成，只把精炼结论汇报给主 Agent，避免主窗口爆炸。',
      analogy: '项目总监不必亲自翻阅 500 页原始调研问卷，只让调研小组整理出 1 页摘要呈报上来。'
    },
    procedural_memory: {
      title: '程序性记忆（Procedural Memory）',
      category: '上下文与记忆',
      chapter: 'ch8', section: 'sec-frontier',
      oneLiner: '区别于记住“某个事实”（情景/语义记忆），程序性记忆沉淀的是“做某类事情的最佳步骤与工作套路”，让 Agent 下次遇到同类任务直接复用熟练流程。',
      analogy: '记住“上海在华东”是事实记忆，而学会“骑自行车或按公司规范发版上线的一整套顺手流程”就是程序性记忆。'
    },

    /* ===== 检索与 RAG (15) ===== */
    embedding: {
      title: 'Embedding（文本向量嵌入）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-2d-warmup',
      oneLiner: '把一段文字翻译成一串有几百上千个数字的坐标，意思越相近的话，它们在空间里的坐标靠得越近。',
      analogy: '就像给全图书馆每段话发一个精准经纬度：讲“差旅报销”和“出差补贴”的段落会被分在隔壁街区。'
    },
    vector: {
      title: '向量（Vector）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-vector-universe',
      oneLiner: '按固定顺序排成一排的数字（例如 [0.12, -0.84, 0.45...]），用来在多维空间中定位一个概念或语义方向。',
      analogy: '就像给一道菜从“甜、咸、辣、麻、油”五个维度各打一个分，这 5 个数合起来就是它的风味坐标。'
    },
    cosine: {
      title: '余弦相似度（Cosine Similarity）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-vector-universe',
      oneLiner: '通过测量两个语义向量之间的夹角大小来判断意思像不像：方向越一致（夹角越小），相似度越接近 1。',
      analogy: '看两根指南针指向有多一致：同指东北方就是高度相关，一南一北则是风马牛不相及。'
    },
    rag: {
      title: 'RAG（检索增强生成）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-2d-warmup',
      oneLiner: '先从外部知识库里精准翻出相关资料片段，再把资料连同问题一起交给大模型作答的工程架构。',
      analogy: '把大模型从“闭卷死记硬背”改成“开卷带精选小抄考试”，既省成本又能随时更新最新资料。'
    },
    chunking: {
      title: '文档切块（Chunking）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-chunking-lab',
      oneLiner: '把一整本厚文档按章节、段落或长度切成几百字一段的小卡片，方便检索时精准命中而不浪费窗口。',
      analogy: '把整本大百科拆成一张张带标题的索引卡片——切得太碎会断章取义，切得太大又装不下。'
    },
    bm25: {
      title: 'BM25（关键词稀疏检索）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-hybrid-rag',
      oneLiner: '经典的字面精确匹配算法，特别擅长搜错码编号（如 ERR_4092）、人名和专有型号，补足语义向量的盲区。',
      analogy: '就像书末的精确索引表：你想查“发票抬头 913100”，字面一模一样才算数，绝不会给你模糊匹配。'
    },
    hybrid_search: {
      title: '混合检索（Hybrid Search）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-hybrid-rag',
      oneLiner: '同时用“按意思找（向量检索）”和“按字面找（BM25）”两路并行搜查，把两边的好结果融合起来。',
      analogy: '找书时既问懂内容的图书管理员（理解意思），又查书名编号电脑（精确字面），两边都不漏网。'
    },
    rrf: {
      title: 'RRF（倒数排名融合）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-hybrid-rag',
      oneLiner: '把两路不同打分尺度的搜索结果，统一只按各自的“名次”加权合并，稳健地选出共同看好的文档。',
      analogy: '两位评委打分标准不同（一个百分制一个十分制），干脆只看“第一名、第二名”的名次来汇总总榜。'
    },
    reranker: {
      title: 'Reranker（交叉编码精排器）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-hybrid-rag',
      oneLiner: '在粗筛出前 20 条候选资料后，逐条把“问题 + 文档”拼在一起精读打分，挑出最精准的前 3 条。',
      analogy: '招聘先靠 HR 快筛出 20 份简历（粗排），再由用人主管逐份细读面试敲定前 3 名（精排）。'
    },
    hallucination: {
      title: '幻觉（Hallucination）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-chunking-lab',
      oneLiner: '大模型在缺乏依据时，依然用极其自信流畅的语气编造出看似合理、实则完全错误的事实或数字。',
      analogy: '就像一个极其擅长圆场却不肯说“我不知道”的辩手，遇到没背过的法条会顺嘴编出一条听着很像的。'
    },
    agentic_rag: {
      title: 'Agentic RAG（自主多步检索）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-frontier-rag',
      oneLiner: '不再“问一次搜一次就交卷”，而是由 Agent 自己改写关键词、判断资料够不够、发现缺页后继续追查另一份文档，拼齐证据再作答。',
      analogy: '就像资深调查记者：查完第一份年报发现缺附注，立刻自己去翻下一份公告和新闻稿，直到所有数字对上账才动笔。'
    },
    golden_retrieval: {
      title: 'Golden Retrieval（给定参考文档）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'golden-retrieval-example',
      oneLiner: '评测时把人工标好的必读资料直接交给模型，对照让它自己检索的结果，分辨漏查资料和读错条款。',
      analogy: '考试时再发一份标好页码的课本。还把“最多赔”看成“一定赔”，就得再练读题。'
    },
    colpali: {
      title: 'ColPali（视觉页面直检）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-frontier-rag',
      oneLiner: '直接用多模态视觉模型把整页 PDF（含复杂表格、柱状图、排版布局）编码成向量块做检索，彻底绕开传统 OCR 切碎表格的痛点。',
      analogy: '找财报里的折线图时，不再靠歪歪扭扭的文字识别碰运气，而是像人翻书一样直接凭“这一页长什么样”一眼锁定。'
    },
    late_chunking: {
      title: 'Late Chunking（延迟切片）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-frontier-rag',
      oneLiner: '先让支持长上下文的 Embedding 模型通读整篇文章，再按段落切出各块向量，使每一小块天然保留“它指的是哪家公司、哪一年”的全文语境。',
      analogy: '先把整篇文章从头读懂再剪成卡片做标注，而不是闭着眼先剪碎成纸条再分别猜每张纸条里的“它”是谁。'
    },
    acl_filtering: {
      title: 'ACL 权限预过滤（Pre-Filtering）',
      category: '检索与 RAG',
      chapter: 'ch3', section: 'sec-frontier-rag',
      oneLiner: '在向量数据库执行检索的当下就强制带上用户部门与权限标签过滤，绝不在搜完 Top-5 之后再事后删掉，既防止越权泄露也避免搜出 0 条结果。',
      analogy: '门禁刷卡在进档案室前就限定了你只能打开本部门的柜子，而不是把机密文件抱出来后再由保安临时抽走。'
    },

    /* ===== Agent 与协议 (21) ===== */
    function_calling: {
      title: 'Function Calling（工具调用）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'scrolly-agent-loop',
      oneLiner: '模型不直接瞎猜答案，而是输出一份结构化的“工具调用申请”（例如：请帮我查上海今日天气），由程序代为执行。',
      analogy: '就像经理写一张签批单递给财务去查账，自己不用翻账本，等财务把真实报表交回来再做决定。'
    },
    schema: {
      title: 'Schema（数据契约 / 说明书）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'scrolly-agent-loop',
      oneLiner: '严格定义每个工具叫什么名字、需要填哪些必填参数以及格式要求（数字还是文本）的规格说明书。',
      analogy: '就像医院挂号单上的必填栏：姓名（文字）、年龄（整数）、科室（下拉单选），缺一不可。'
    },
    sandbox: {
      title: '沙箱（Sandbox）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'lab-codeact-security',
      oneLiner: '把 AI 执行代码、操作文件或跑命令限制在一个与真实生产环境完全隔离的安全小房间里。',
      analogy: '就像化学实验室里的防爆通风橱：就算里面的试管炸了，也绝对伤不到外面的主服务器和数据库。'
    },
    while_loop: {
      title: '循环控制（While Loop）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'scrolly-agent-loop',
      oneLiner: 'Agent 架构最朴素的骨架：只要模型还没给出最终答复（且没超最大步数），就不断把工具结果喂回给它继续思考。',
      analogy: '就像做菜时“尝一口 → 太淡就加盐 → 再尝一口”，直到味道达标才关火出锅。'
    },
    react: {
      title: 'ReAct（思考-行动闭环）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'lab-react-sandbox',
      oneLiner: 'Reasoning + Acting：让模型交替进行“分析现状（Thought）→ 调用工具（Action）→ 观察结果（Observation）”，边查边想。',
      analogy: '就像医生看病：先推测病因，再开一项化验单，看完化验结果再决定下一步检查还是开药。'
    },
    mcp: {
      title: 'MCP（模型上下文协议）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'lab-mcp-context',
      oneLiner: 'Model Context Protocol：统一连接 AI 应用与外部数据源、工具服务的开放标准，避免每个模型都重写一套接口。',
      analogy: '就像电子设备领域的 USB-C 接口：不管是键盘、硬盘还是显示器，插上统一接口就能立刻用。'
    },
    mcp_apps: {
      title: 'MCP Apps（带交互界面的工具生态）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'mcp-version-note',
      oneLiner: 'MCP 协议的新演进：工具服务不仅返回冷冰冰的纯文本，还能直接在对话里渲染出可点击的审批表单、数据图表或可视化确认卡片。',
      analogy: '以前订机票助手只能给你发一长串文字让你打字回复“确认”，现在直接弹出一张清晰登机牌卡片让你点一下按钮。'
    },
    json_rpc: {
      title: 'JSON-RPC（轻量远程调用协议）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'lab-mcp-context',
      oneLiner: '用极简的 JSON 格式在两个程序间表达“我要调用哪个方法、传什么参数、返回什么结果”，MCP 底层就用它。',
      analogy: '就像标准化对讲机暗号：“呼叫仓库，执行查库存，编号 4092，完毕”，对方按同样格式回传数字。'
    },
    codeact: {
      title: 'CodeAct（代码编排工具）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'lab-codeact-security',
      oneLiner: '面对批量过滤、数据统计或多接口聚合任务时，让模型直接写一小段 Python 放进沙盒一次跑完，只返回精炼汇总，替代几十轮缓慢昂贵的碎步 JSON 调用。',
      analogy: '与其让厨师每切一片土豆就跑回客厅汇报一次，不如把整道菜的食谱交给厨房一次炒好端出来。'
    },
    tool_search: {
      title: 'Tool Search（工具检索）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'tool-search-example',
      oneLiner: '从有权使用的工具里查找当前需要的几项，把名称、用途和参数说明交给模型。要拿到业务结果，还得另发一次工具调用。',
      analogy: '翻电话簿找到了财务室的分机号码。报销单的进度，要等拨通电话才知道。'
    },
    skills_progressive: {
      title: 'Agent Skills（技能手册与渐进式披露）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'skill-files',
      oneLiner: '平时只展示技能名称和简介。用到时再读 SKILL.md 里的操作规程，按需取用它引用的资料或脚本。权限仍由执行环境把关。',
      analogy: '维修工上门只带轻便目录本，确认坏的是空调压缩机后，再从工具箱里翻出对应的那一页维修手册。'
    },
    computer_use: {
      title: 'Computer Use（视觉桌面操控）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'lab-codeact-security',
      oneLiner: '当老旧软件或网页后台根本没有 API 时，让 Agent 截屏看懂界面，直接输出鼠标点击坐标和键盘输入完成操作，再截屏验收结果。',
      analogy: '就像请了一位坐在电脑前的远程代操作员：能走高速接口（API）绝不慢悠悠点鼠标，但没有接口的老系统也能靠它搞定。'
    },
    mcp_tasks: {
      title: 'MCP Tasks（异步任务扩展）',
      category: 'Agent 与协议',
      chapter: 'ch5', section: 'task-receipt',
      oneLiner: '双方支持这项扩展时，工具可以先交回任务编号。2026-07-28 版用 tasks/get 查进度或取结果，需要补材料时用 tasks/update。',
      analogy: '检验科先给一张取件条。凭条可以查报告出来没有，丢了取件条也不能断定没做过检查。'
    },
    a2a_protocol: {
      title: 'A2A（Agent-to-Agent 协作协议）',
      category: 'Agent 与协议',
      chapter: 'ch5', section: 'section-frontier-multiagent',
      oneLiner: '独立的 Agent 之间交换消息、委托任务和交付结果的开放协议。可以先看对方的能力名片，简单请求也能当场回复。',
      analogy: '如果 MCP 是个人电脑插键盘鼠标的 USB-C（纵向接工具），A2A 就是两家不同公司客服团队之间标准化的工单协作接口（横向连 Agent）。'
    },
    idempotency: {
      title: '幂等性（Idempotency）',
      category: 'Agent 与协议',
      chapter: 'ch5', section: 'write-recovery',
      oneLiner: '同一个操作因为网络重试不小心发了两次，最终产生的结果仍然和只执行一次完全相同，不会扣两遍钱。',
      analogy: '就像电梯的楼层按钮：你心急连按五下“8 楼”，电梯也只会稳稳停一次 8 楼，不会去 40 楼。'
    },
    hitl: {
      title: 'HITL（人类在环审批）',
      category: 'Agent 与协议',
      chapter: 'ch4', section: 'lab-codeact-security',
      oneLiner: 'Human-in-the-Loop：当 Agent 准备执行发邮件、退款、删库等高风险写操作时，自动暂停等真人点击批准。',
      analogy: '就像自动驾驶遇到复杂施工路段，系统先停下来提示人类司机接管方向盘确认。'
    },
    workflow: {
      title: 'Workflow（确定性工作流）',
      category: 'Agent 与协议',
      chapter: 'ch5', section: 'section-spectrum',
      oneLiner: '由工程师事先画好固定步骤和条件分支的流水线，大模型只在指定节点里负责阅读、分类或起草，稳定可控。',
      analogy: '就像工厂的标准化装配线：先洗菜、再切菜、再下锅，顺序铁打不动，容错率远高于自由发挥。'
    },
    dag: {
      title: 'DAG（有向无环图）',
      category: 'Agent 与协议',
      chapter: 'ch5', section: 'section-spectrum',
      oneLiner: '把多步任务画成带有先后箭头的流程图，且保证不会走成死循环，清楚标明哪些步骤能同时并行。',
      analogy: '就像做一桌菜的时间规划图：烧水的同时可以切青菜，但必须等水开了才能下面条。'
    },
    state_machine: {
      title: '状态机（State Machine）',
      category: 'Agent 与协议',
      chapter: 'ch5', section: 'lab-state-machine',
      oneLiner: '明确记录任务当前处于哪个阶段（如“待审批 / 执行中 / 已完成”）以及合法转换条件的控制模型。',
      analogy: '就像网购订单状态：已下单 → 已付款 → 运输中 → 已签收，每一步状态清晰可追溯。'
    },
    checkpoint: {
      title: 'Checkpoint（检查点存档）',
      category: 'Agent 与协议',
      chapter: 'ch5', section: 'lab-state-machine',
      oneLiner: '在长流程 Agent 每完成关键一步后自动保存当前状态，就算中途断电、报错或等审批，也能原地续跑。',
      analogy: '就像单机游戏的自动存档点：打 Boss 失败不用从第一关重来，直接读取刚刚的存档继续。'
    },
    multi_agent: {
      title: 'Multi-Agent（多智能体协作）',
      category: 'Agent 与协议',
      chapter: 'ch5', section: 'section-spectrum',
      oneLiner: '让多个分工不同的 AI 角色（如规划者、执行者、质检员）各司其职、互相校验，处理单一提示词搞不定的大任务。',
      analogy: '把原本一个人硬扛的全流程拆成一个小团队：主笔写初稿，编辑挑毛病，法务审合规。'
    },

    /* ===== 评估与生产 (14) ===== */
    eval: {
      title: 'Eval（系统化评估）',
      category: '评估与生产',
      chapter: 'ch6', section: 'lab-judge',
      oneLiner: '用一批覆盖真实场景的标准测试集和打分规则，量化衡量改完提示词或模型后到底是变好了还是变差了。',
      analogy: '不再靠“我觉得这次回答挺顺眼”凭感觉上线，而是像高考模拟卷一样跑分，看真实及格率。'
    },
    trace: {
      title: 'Trace（全链路追踪）',
      category: '评估与生产',
      chapter: 'ch6', section: 'section-observability',
      oneLiner: '把一次用户请求背后经历的每一次检索、工具调用、大模型往返、耗时和花费全部按时间线录下来。',
      analogy: '就像快递物流全轨迹：包裹几点离仓、在哪卡了 3 小时、哪一步花了多少钱，一目了然。'
    },
    span: {
      title: 'Span（耗时跨度节点）',
      category: '评估与生产',
      chapter: 'ch6', section: 'section-observability',
      oneLiner: '一条完整 Trace 里拆出的每一个具体子步骤（如“向量检索 120ms”、“主模型生成 1400ms”）。',
      analogy: '一趟通勤的总时长是 Trace，其中“等地铁 5 分钟、乘车 20 分钟、步行 8 分钟”各是一个 Span。'
    },
    telemetry: {
      title: '可观测性遥测（Telemetry）',
      category: '评估与生产',
      chapter: 'ch6', section: 'section-observability',
      oneLiner: '系统运行时自动向外上报的日志、耗时曲线、Token 账单与错误率数据，让工程师不用盲猜线上故障。',
      analogy: '就像飞机驾驶舱里的高度表、油量表和发动机温度计，飞行中任何异常立刻亮灯报警。'
    },
    p95: {
      title: 'P95 延迟（95 分位耗时）',
      category: '评估与生产',
      chapter: 'ch6', section: 'lab-pareto',
      oneLiner: '把 100 次请求按耗时从短到长排好，取第 95 个的耗时。比“平均耗时”更能暴露长尾卡顿问题。',
      analogy: '把过去 100 天上班的耗时从短到长排好。第 95 天对应 50 分钟，说明至少有 95 天能在 50 分钟内到公司。'
    },
    pass_k: {
      title: 'pass@k 与 pass^k（偶然成功 vs 连续稳定）',
      category: '评估与生产',
      chapter: 'ch6', section: 'lab-reliability',
      oneLiner: 'pass@k 问“试 k 次只要成功 1 次行不行”；pass^k 问“连跑 k 次必须次次全对的概率”，生产上线要盯后者。',
      analogy: '投篮连投 5 球进 1 个（pass@5）很容易，但要求连进 5 个不失手（pass^5）才是真正的专业水平。'
    },
    holdout: {
      title: 'Holdout Set（留出集）',
      category: '评估与生产',
      chapter: 'ch6', section: 'holdout-example',
      oneLiner: '从样本中事先留出的一份独立考卷。平时训练、改提示词和挑方案不用这份题，验收时再用它估计遇到新题的表现。',
      analogy: '平时按错题本练习，期末另拆一份没见过的卷子。照着期末卷反复订正，下一次就得另出题了。'
    },
    cohen_kappa: {
      title: 'Cohen’s Kappa（一致性系数）',
      category: '评估与生产',
      chapter: 'ch6', section: 'lab-judge',
      oneLiner: '扣除“瞎蒙碰巧一致”的运气成分后，衡量 AI 裁判与人类专家打分到底有多一致的严谨指标（越接近 1 越可靠）。',
      analogy: '两位阅卷老师给作文判“及格/不及格”，Kappa 用来检验他们是真的标准统一，还是碰巧蒙对。'
    },
    pareto: {
      title: '帕累托前沿（Pareto Frontier）',
      category: '评估与生产',
      chapter: 'ch6', section: 'lab-pareto',
      oneLiner: '在“质量、速度、成本”不可能同时占全的权衡中，那些“不可能在不牺牲另一项的前提下再变好”的最优方案集合。',
      analogy: '买车时总有又贵又慢的冤大头款，帕累托前沿就是把冤大头全剔除后，每个价位段最值得选的那条黄金线。'
    },
    trajectory_eval: {
      title: 'Trajectory Eval（过程轨迹评估）',
      category: '评估与生产',
      chapter: 'ch6', section: 'lab-flywheel',
      oneLiner: '不止看 Agent 最后一句答得对不对，还全面审查它中途走了几步、有没有绕远路重试、是否触碰未授权工具以及引用是否忠实于原文。',
      analogy: '考驾照不能只看“车最后停进车位没有”，还得看中途有没有压实线、闯红灯或来回倒车十次。'
    },
    data_flywheel: {
      title: '线上数据飞轮（Bad-Case Flywheel）',
      category: '评估与生产',
      chapter: 'ch6', section: 'lab-flywheel',
      oneLiner: '从实际服务中找出经常出错的任务，脱敏、核实原因，编成以后每次发版都要重跑的回归题。',
      analogy: '这周错了两道换货题，就把相似问法也记进错题本。下次改完程序再做一遍，看看有没有犯老毛病。'
    },
    distillation: {
      title: '模型蒸馏（Distillation）',
      category: '评估与生产',
      chapter: 'ch6', section: 'lab-flywheel',
      oneLiner: '先用强大但昂贵的旗舰模型跑出大批经验证满分的优质样本与推理轨迹，再用这些样本训练轻巧便宜的小模型，在垂直业务里保留九成以上效果并省下八成成本。',
      analogy: '请特级名师把 5,000 道真题的满分思路整理成精编讲义，徒弟背透讲义后就能以十分之一的时薪独立处理日常同类型任务。'
    },
    guardrails: {
      title: 'Guardrails（输入/输出安全护栏）',
      category: '评估与生产',
      chapter: 'ch6', section: 'safety-checks',
      oneLiner: '架在主模型前后的高速轻量安全检查站：自动给手机号/身份证脱敏、拦下越狱攻击、并在输出前校验是否泄露机密或违规承诺。',
      analogy: '就像机场安检口与海关出境检查：既拦住不让危险品带上飞机，也拦住不该流出的机密文件带出公司。'
    },
    red_teaming: {
      title: '自动化红队测试（Red-Teaming）',
      category: '评估与生产',
      chapter: 'ch6', section: 'safety-checks',
      oneLiner: '在上线前专门派出“攻击型测试 Agent”模拟黑客和刁钻用户，批量轰炸提示词注入、套取系统规则与越权诱导话术，提前堵死漏洞。',
      analogy: '银行金库正式启用前，专门花钱请白帽安全专家扮演大盗来反复试撬门锁，找出薄弱环节先加固。'
    },

    /* ===== 前沿架构与综述 (37) ===== */
    transformer: {
      title: 'Transformer（现代大模型骨架）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-attention-3d',
      oneLiner: '2017 年提出的神经网络架构，靠“注意力机制”并行捕捉句子中任意两个词的远距离联系，是所有现代大模型的基石。',
      analogy: '过去模型像拿放大镜逐字往后挪，Transformer 像一眼俯瞰整张棋盘，直接看清全局棋子关系。'
    },
    qkv: {
      title: 'Q / K / V（查询、键、值）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-attention-3d',
      oneLiner: '注意力机制的三个角色：当前词亮出“我想找什么”(Q)，去和前面每个词的“标签”(K)匹配，再按匹配度取走它们的“干货”(V)。',
      analogy: '就像去图书馆查资料：你手里的问题清单是 Q，书脊上的目录标签是 K，翻开书读到的正文内容是 V。'
    },
    rope: {
      title: 'RoPE（旋转位置编码）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-attention-3d',
      oneLiner: '用给向量旋转不同角度的方式，巧妙记住每个字排在第几位以及两个字之间隔了多远，让长文本推演更稳。',
      analogy: '就像给每个词语发一块指针角度随位置递增的手表，看两块表的夹角差，立刻知道两词相距几步。'
    },
    moe: {
      title: 'MoE（混合专家架构）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-scaling-lab',
      oneLiner: 'Mixture of Experts：模型体内藏着多位专长不同的“小专家”，每次回答只唤醒最对口的 2 位干活，既聪明又省算力。',
      analogy: '综合医院有 64 位专科医生（总参数大），但你感冒挂号时只需唤醒 2 位呼吸科医生接诊（激活参数小）。'
    },
    mha: {
      title: 'MHA（传统多头注意力）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-long-context-arch',
      oneLiner: 'Multi-Head Attention：原始 Transformer 的标准做法，每个注意力头都保存自己独立的一整套 Key/Value 缓存，在长上下文与高并发下极易撑爆显存。',
      analogy: '就像 32 位研究员各自单独买一整套 24 史放在自己工位上，书架很快被塞得水泄不通。'
    },
    gqa: {
      title: 'GQA（分组查询注意力）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-long-context-arch',
      oneLiner: 'Grouped-Query Attention。几个查询头共用一组键和值。每 8 个头合用一份时，需保存的 KV 就只有原来的八分之一。',
      analogy: '32 位员工不再每人各自复印一份厚档案，而是每 4 人围着同一张桌子共用 1 份档案，复印费和占地瞬间减掉四分之三。'
    },
    mla_attention: {
      title: 'MLA（多头潜在注意力）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-long-context-arch',
      oneLiner: 'DeepSeek-V2/V3 用低维向量保存联合压缩的信息，另外留一小段位置信息。缓存大小由这两段的维度决定。',
      analogy: '以前进考场得把 32 本厚词典原样塞进背包，MLA 先把它们压成一张高密度微缩胶片放进口袋，查到哪页再瞬间放大看。'
    },
    ssm_mamba: {
      title: 'SSM / 混合线性注意力（Mamba 等）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-long-context-arch',
      oneLiner: '用固定大小的滚动内部状态随读随更新，使计算和显存只随文本长度线性增长 O(L) 而非平方爆炸；常与少量标准注意力层混搭兼得长程速度与精准回忆。',
      analogy: '读百万字长篇小说时，平时靠脑海里不断更新的“剧情进度条”飞快推进，只在关键伏笔章节回头翻精准原文。'
    },
    csa: {
      title: 'CSA（Compressed Sparse Attention，压缩稀疏注意力）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'kv-lookup',
      oneLiner: 'DeepSeek-V4 的一种注意力层。把上文压成较细的记录，每个查询通过索引挑一部分细看，手边最近的原文也能看。',
      analogy: '每几行就记一条索引卡。卡片写得细，查一个词时就只抽其中相关的一叠。'
    },
    hca: {
      title: 'HCA（Heavily Compressed Attention，高度压缩注意力）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'kv-lookup',
      oneLiner: 'DeepSeek-V4 的另一种注意力层。把更长的内容合成一条记录，逐条查看已经生成的压缩记录，同时保留最近的局部窗口。',
      analogy: '每一大段只留一行提要，省下查索引的工夫，回看时把这本薄提要从头翻到尾。'
    },
    nsa_sparse: {
      title: 'NSA（原生稀疏注意力）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-long-context-arch',
      oneLiner: 'Native Sparse Attention：训练时就教模型学会自动跳过无关文本块，只把昂贵的精细注意力集中在粗粒度摘要、高相关块和最近窗口上，大幅提速超长文本推理。',
      analogy: '就像老练的律师审 500 页合同：先扫目录定位 3 处关键违约条款精读，绝不逐字平均用力。'
    },
    scaling_law: {
      title: 'Scaling Law（扩展定律）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-scaling-lab',
      oneLiner: '经验发现：只要按黄金比例同步增大模型规模、训练数据量和算力，模型误差就会沿着极其平滑的数学曲线稳步下降。',
      analogy: '就像遵循配方的健身增肌规律：蛋白质、训练量和睡眠按比例齐头并进，体能进步可以提前预测。'
    },
    test_time_compute: {
      title: 'Test-Time Compute（测试时思考计算）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-scaling-lab',
      oneLiner: '不只靠训练时死记硬背，而是在回答难题时允许模型多花几秒打草稿、反思验算，用“思考时长”换取更高准确率。',
      analogy: '同样智商的学生，遇到奥数压轴题时给 10 分钟打草稿验算，成绩会大幅超过 10 秒抢答。'
    },
    sft: {
      title: 'SFT（监督微调）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-posttrain-vllm',
      oneLiner: 'Supervised Fine-Tuning：给读完海量网页的基座模型看一批高质量问答范例，教它学会按人类习惯礼貌、清晰地答题。',
      analogy: '就像刚毕业的大学生博览群书却不懂职场规矩，拿 500 份优秀公文范本临摹一遍就上道了。'
    },
    lora: {
      title: 'LoRA（低秩轻量微调）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-posttrain-vllm',
      oneLiner: '冻结大模型原本庞大的参数不动，只在旁边外挂极小一块可训练补丁矩阵，让中小团队用单张显卡也能低成本定制微调模型。',
      analogy: '不必把整栋大楼拆掉重建，只需在关键房间加装一套可随时拆换的定制模块即可换风格。'
    },
    rlhf: {
      title: 'RLHF（基于人类反馈的强化学习）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-posttrain-vllm',
      oneLiner: '让人类标注员对比模型的多个回答选出“哪个更好”，再训练模型持续朝人类偏好的方向优化。',
      analogy: '就像学演讲时台下有教练不断给掌声或提醒，讲者慢慢掌握了既诚实又让人爱听的表达方式。'
    },
    dpo: {
      title: 'DPO（直接偏好优化）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-posttrain-vllm',
      oneLiner: '省掉单独训练复杂“打分裁判模型”的麻烦，直接拿“好回答 vs 差回答”成对样本教模型提高好答案概率。',
      analogy: '不用再请一位专门的打分裁判，直接把“满分作文”和“跑题作文”摆在一起对比改进。'
    },
    grpo: {
      title: 'GRPO（组相对策略优化）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-posttrain-vllm',
      oneLiner: '针对数学、代码等有客观对错的任务，让模型一口气想出多条解法互相比拼，奖励答对的推理路径，激发出自我反思能力。',
      analogy: '给同一道编程题写 8 种解法，直接跑自动化测试判对错——通过测试的思路加分，挂掉的扣分。'
    },
    rlvr: {
      title: 'RLVR（可验证奖励强化学习）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-frontier-2026',
      oneLiner: 'Reinforcement Learning with Verifiable Rewards：在代码、数学、工具调用等有客观对错的场景，直接用编译器、单元测试或验算器自动判分来驱动模型强化学习。',
      analogy: '不用请昂贵教练主观打分，直接用自动阅卷机判对错——做对就奖励推理路径，逼出模型自己验算纠错的“顿悟”能力。'
    },
    prm_orm: {
      title: 'PRM 与 ORM（过程奖励 vs 结果奖励）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-frontier-2026',
      oneLiner: 'ORM 只看最终答案对不对给分（客观便宜易扩展）；PRM 对中间每一步推理逐行打分（信息密但标注极贵，且容易被模型“刷步骤字数”钻空子）。',
      analogy: 'ORM 像只批改数学题最后答案，PRM 像老师批改草稿纸上的每一行算式——草稿批得细却成本极高，还怕学生凑漂亮废话骗过程分。'
    },
    synthetic_data: {
      title: '合成数据（Synthetic Data）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-frontier-2026',
      oneLiner: '当互联网上优质人类文本趋于耗尽后，利用强模型结合程序验证器自动生成、筛选和改写高质量题目与推理详解，成为持续突破数据墙的新燃料。',
      analogy: '历年真题全刷完了之后，由特级命题组配合自动验算机批量编制高质量模拟题库继续精进。'
    },
    diffusion_llm: {
      title: 'Diffusion LLM（扩散语言模型）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-frontier-2026',
      oneLiner: '不同于传统模型一次只能从左到右吐 1 个 Token，扩散语言模型像修图去噪一样，并行把整段模糊文字分几步同时清晰化，探索突破生成速度上限的新路线。',
      analogy: '传统模型像钢笔从左到右一字一字写，扩散模型像暗房里冲洗相片——整页画面在几秒内同步从模糊变清晰。'
    },
    paged_attention: {
      title: 'PagedAttention（分页注意力显存管理）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-posttrain-vllm',
      oneLiner: '把显存切成一个个标准小格子按需分配给不同用户的 KV Cache，消灭传统预留整块显存造成的 60% 空间浪费。',
      analogy: '就像电脑内存或酒店灵活拼房：客人住几晚开几张床，不再提前把整层楼锁死导致空置浪费。'
    },
    pd_disaggregation: {
      title: 'PD 分离部署（Prefill/Decode Disaggregation）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-frontier-2026',
      oneLiner: '在推理机房里把吃算力的 Prefill（并行读题）和吃显存带宽的 Decode（逐字生成）拆到两组专职 GPU 集群上运行，中间通过高速网络传 KV Cache，互不抢资源。',
      analogy: '繁忙餐厅把“洗菜备料间”和“旺火炒菜灶”彻底分开，避免大桌客人的备料把正在出餐的灶台全堵死。'
    },
    quantization: {
      title: '量化（Quantization）',
      category: '前沿架构与综述',
      chapter: 'ch7', section: 'sec-posttrain-vllm',
      oneLiner: '把模型参数从高精度小数（如 16 位）压缩成更轻便的低精度数字（如 8 位或 4 位），在几乎不掉分的前提下大幅省显存提速。',
      analogy: '就像把 100MB 的无损原始照片转成肉眼几乎看不出区别的 15MB 高清图，传输和打开快了好几倍。'
    },
    agentic_rl: {
      title: '端到端 Agentic RL',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-frontier',
      oneLiner: '直接把模型放进真实终端、代码仓库或浏览器沙盒里，让它在多轮“思考—调工具—看报错—自我修复”后根据最终任务是否跑通接受端到端强化学习。',
      analogy: '不再只在纸上背菜谱，而是直接把学徒送进真实后厨练兵，菜烧熟尝着合格才给正反馈。'
    },
    world_model: {
      title: 'World Model（世界模型）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-frontier',
      oneLiner: '能够在脑海里推演“如果我采取这个动作，外部物理世界或软件界面下一秒会变成什么样”的内部环境模拟器，帮助 Agent 在真正动手前先预演后果。',
      analogy: '就像围棋手落子前先在脑海里推演三步之后的棋盘局势，不必真把棋子下错才知道会输。'
    },
    vla: {
      title: 'VLA（视觉-语言-动作模型）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-frontier',
      oneLiner: 'Vision-Language-Action：把“看懂画面 + 听懂人话指令 + 输出机械臂或机器人连续控制动作”统一在同一个大模型里，是 AI 走向物理具身的关键范式。',
      analogy: '让大脑的眼睛、耳朵和双手连成一套神经系统：听到“把桌上的红苹果递给我”，一眼定位并平滑伸手拿起。'
    },
    continual_learning: {
      title: '持续学习（Continual Learning）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-frontier',
      oneLiner: '让 AI 系统在日常工作流中不断吸收团队新规、记住过往教训并持续变聪明，而不会一关对话窗口就“下班失忆”或学了新东西忘掉旧本领。',
      analogy: '一位能把上周复盘会总结的教训真正记进肌肉记忆里的资深员工，而不是每天早上都像第一天入职的新人。'
    },
    long_horizon: {
      title: '长程任务（Long-Horizon Task）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-frontier',
      oneLiner: '需要跨越数十至数百步操作、持续几十分钟甚至数小时才能完成的目标（如重构整个模块或深度行业调研），极其考验目标防漂移、断点存档与预算控制。',
      analogy: '百米冲刺闭着眼猛跑就能到终点，但跑一场 42 公里马拉松必须有补给站、配速表和防迷路路标。'
    },
    bitter_lesson: {
      title: 'The Bitter Lesson（苦涩的教训）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-frontier',
      oneLiner: 'AI 泰斗 Rich Sutton 的名言：历史反复证明，依赖人类手工雕琢的繁琐规则最终往往被通用算力与学习方法超越。对应用工程师的启示是：别造脆性微操脚手架，把护城河建在私有数据、沙盒与业务评估上。',
      analogy: '与其给马车精雕细琢十套复杂缰绳，不如提前修好能跑任何新一代高速列车的铁轨、信号灯和安全护栏。'
    },
    swe_bench: {
      title: 'SWE-bench（真实软件工程基准）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-survey',
      oneLiner: '从真实开源软件仓库收集的修 Bug 考题，Agent 必须自己读代码、改补丁并跑通全部单元测试才算过关。',
      analogy: '不再考纸面背诵语法，而是直接把候选人放进真实公司代码库里修一个线上故障。'
    },
    terminal_bench: {
      title: 'Terminal-Bench（终端任务评测）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-sysdesign',
      oneLiner: '给助手任务说明和可操作的终端环境，由独立的验收程序检查办完后的文件和环境状态。2.0 版可以用 Harbor 运行。',
      analogy: '交上来的统计表要打开核对日期和每列的合计，不能只听交表的人说算好了。'
    },
    browsecomp: {
      title: 'BrowseComp（深度检索核验基准）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-survey',
      oneLiner: '专门测试 Deep Research 类 Agent 能否在浩瀚互联网里通过多跳追踪、交叉核验挖出极难查找的冷门确切事实，且不靠幻觉蒙混过关。',
      analogy: '就像一场硬核档案寻宝赛：答案藏在五层交叉线索背后，靠第一页搜索结果根本答不出来。'
    },
    osworld: {
      title: 'OSWorld（真实操作系统交互基准）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'sec-survey',
      oneLiner: '在真实的 Ubuntu / Windows / macOS 桌面环境里考核 Agent 跨浏览器、电子表格、代码编辑器与办公软件完成真实人类日常电脑任务的能力。',
      analogy: '考的不是单选试卷，而是像真人一样打开三四个桌面软件，导出数据、做完图表再按格式发出去。'
    },
    full_duplex: {
      title: 'Full Duplex（全双工语音）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'voice-eval',
      oneLiner: '通话双方可以同时说和听。语音助手要分辨随口应声和真的插话，还要及时停下并更新正在办理的事项。',
      analogy: '客服电话里你说“嗯”，对方接着讲。你说“先别退”，对方会停下来听你把话说完。'
    },
    tau_bench: {
      title: 'τ-bench（策略合规多轮交互基准）',
      category: '前沿架构与综述',
      chapter: 'ch8', section: 'voice-eval',
      oneLiner: '用模拟顾客和可复原的业务环境考核 Agent。按任务要求核对账目变化、需要告知的事实等。2.0 版可用同一组任务比较文字和语音服务。',
      analogy: '把同一笔改签从原始订单开始重办五遍。每次看票改得对不对，另外记下电话里有没有打断顾客。'
    }
  };

  /* -------------------- Safe Auto-Annotator Keyword Rules (Longest-First) -------------------- */

  var AUTO_ANNOTATE_RULES = [
    { kw: 'Speculative Decoding', key: 'speculative_decoding' },
    { kw: 'Harness Engineering', key: 'harness_engineering' },
    { kw: 'Structured Output', key: 'structured_output' },
    { kw: 'Test-Time Compute', key: 'test_time_compute' },
    { kw: 'The Bitter Lesson', key: 'bitter_lesson' },
    { kw: 'Prompt Injection', key: 'prompt_injection' },
    { kw: 'Function Calling', key: 'function_calling' },
    { kw: 'Prompt Caching', key: 'prompt_caching' },
    { kw: 'Trajectory Eval', key: 'trajectory_eval' },
    { kw: 'PagedAttention', key: 'paged_attention' },
    { kw: 'Context Window', key: 'context_window' },
    { kw: 'Terminal-Bench', key: 'terminal_bench' },
    { kw: 'Hybrid Search', key: 'hybrid_search' },
    { kw: 'Late Chunking', key: 'late_chunking' },
    { kw: 'Computer Use', key: 'computer_use' },
    { kw: 'Git Worktree', key: 'git_worktree' },
    { kw: 'Context Rot', key: 'context_rot' },
    { kw: 'Agentic RAG', key: 'agentic_rag' },
    { kw: 'World Model', key: 'world_model' },
    { kw: 'Red-Teaming', key: 'red_teaming' },
    { kw: 'Rate Limit', key: 'rate_limit' },
    { kw: 'BrowseComp', key: 'browsecomp' },
    { kw: 'SWE-bench', key: 'swe_bench' },
    { kw: 'Guardrails', key: 'guardrails' },
    { kw: 'Distillation', key: 'distillation' },
    { kw: 'Checkpoint', key: 'checkpoint' },
    { kw: 'WebSocket', key: 'websocket' },
    { kw: 'Telemetry', key: 'telemetry' },
    { kw: 'Embedding', key: 'embedding' },
    { kw: 'Reranker', key: 'reranker' },
    { kw: 'JSON-RPC', key: 'json_rpc' },
    { kw: 'KV Cache', key: 'kv_cache' },
    { kw: 'MCP Apps', key: 'mcp_apps' },
    { kw: 'Markdown', key: 'markdown' },
    { kw: 'CodeAct', key: 'codeact' },
    { kw: 'ColPali', key: 'colpali' },
    { kw: 'OSWorld', key: 'osworld' },
    { kw: 'MicroVM', key: 'microvm' },
    { kw: 'Webhook', key: 'webhook' },
    { kw: 'Sandbox', key: 'sandbox' },
    { kw: 'τ-bench', key: 'tau_bench' },
    { kw: 'WebRTC', key: 'webrtc' },
    { kw: 'Docker', key: 'docker' },
    { kw: 'CI/CD', key: 'ci_cd' },
    { kw: 'OAuth', key: 'oauth' },
    { kw: 'FLOPs', key: 'flops' },
    { kw: 'Mamba', key: 'ssm_mamba' },
    { kw: 'Regex', key: 'regex' },
    { kw: 'RLVR', key: 'rlvr' },
    { kw: 'GRPO', key: 'grpo' },
    { kw: 'RLHF', key: 'rlhf' },
    { kw: 'BM25', key: 'bm25' },
    { kw: 'TTFT', key: 'ttft' },
    { kw: 'TPOT', key: 'tpot' },
    { kw: 'HITL', key: 'hitl' },
    { kw: 'RoPE', key: 'rope' },
    { kw: 'LoRA', key: 'lora' },
    { kw: 'YAML', key: 'yaml' },
    { kw: 'UUID', key: 'uuid' },
    { kw: 'HTTP', key: 'http' },
    { kw: 'JSON', key: 'json' },
    { kw: 'OCR', key: 'ocr' },
    { kw: 'PII', key: 'pii' },
    { kw: 'HBM', key: 'hbm' },
    { kw: 'FP8', key: 'fp8' },
    { kw: 'SQL', key: 'sql' },
    { kw: 'SDK', key: 'sdk' },
    { kw: 'CLI', key: 'cli' },
    { kw: 'A2A', key: 'a2a_protocol' },
    { kw: 'MCP', key: 'mcp' },
    { kw: 'MLA', key: 'mla_attention' },
    { kw: 'GQA', key: 'gqa' },
    { kw: 'MHA', key: 'mha' },
    { kw: 'NSA', key: 'nsa_sparse' },
    { kw: 'DPO', key: 'dpo' },
    { kw: 'SFT', key: 'sft' },
    { kw: 'MoE', key: 'moe' },
    { kw: 'QKV', key: 'qkv' },
    { kw: 'RRF', key: 'rrf' },
    { kw: 'SSE', key: 'sse' },
    { kw: 'FSM', key: 'fsm' },
    { kw: 'DAG', key: 'dag' },
    { kw: 'P95', key: 'p95' },
    { kw: 'VLA', key: 'vla' },
    { kw: 'BPE', key: 'bpe' },
    { kw: 'API', key: 'api' },
    { kw: 'RAG', key: 'rag' }
  ];

  /* -------------------- 8-Chapter Curriculum Metadata -------------------- */

  var CHAPTERS = [
    {
      id: 'ch1',
      num: '01',
      label: '第 01 章',
      phase: 'Phase I · 破除黑盒',
      phaseId: 'phase1',
      accent: 'cobalt',
      title: '掀开黑盒：从 Claude 对话框到无状态推理引擎',
      shortTitle: '无状态推理引擎',
      path: 'chapters/01-llm-engine.html',
      stack: 'Interactive Lab',
      duration: '约 45 分钟',
      takeaway: '真正搞懂为什么大模型没有记性、账单如何按 Token 滚雪球，以及温度、投机解码、思考挡位、视觉/实时语音与缓存背后的物理直觉。'
    },
    {
      id: 'ch2',
      num: '02',
      label: '第 02 章',
      phase: 'Phase I · 破除黑盒',
      phaseId: 'phase1',
      accent: 'cobalt',
      title: '上下文工程：把对话窗口当成一张有限的书桌',
      shortTitle: '上下文工程与记忆',
      path: 'chapters/02-prompt-context.html',
      stack: 'Interactive Lab',
      duration: '约 45 分钟',
      takeaway: '告别玄学调提示词：亲手看见信息一多为什么会“中间遗忘”，掌握长程 Harness 脚手架、外置卸载、自动压缩与防注入边界。'
    },
    {
      id: 'ch3',
      num: '03',
      label: '第 03 章',
      phase: 'Phase II · 知识增强',
      phaseId: 'phase2',
      accent: 'plum',
      title: '向量宇宙与企业级 RAG：让 AI 开卷查公司资料',
      shortTitle: '3D 向量与企业 RAG',
      path: 'chapters/03-rag-3d.html',
      stack: '3D Lab',
      duration: '约 50 分钟',
      takeaway: '从二维罗盘到三维语义宇宙，打通切块、混合检索、精排，再到 Agentic 多步检索、ColPali 视觉直检与企业权限预过滤。'
    },
    {
      id: 'ch4',
      num: '04',
      label: '第 04 章',
      phase: 'Phase III · Agent 实战',
      phaseId: 'phase3',
      accent: 'ochre',
      title: '赋予大脑双手：工具调用、ReAct 闭环与 MCP 标准',
      shortTitle: '工具调用与 MCP',
      path: 'chapters/04-agent-loop.html',
      stack: 'Interactive Lab',
      duration: '约 50 分钟',
      takeaway: '看清 AI 如何自主查日志、遇错自纠、通过 MCP 与 CodeAct 沙箱代码编排高效干活，并掌握 GUI 操控与三道安全防线。'
    },
    {
      id: 'ch5',
      num: '05',
      label: '第 05 章',
      phase: 'Phase III · Agent 实战',
      phaseId: 'phase3',
      accent: 'ochre',
      title: '从单兵到军团：确定性工作流与多智能体编排',
      shortTitle: '工作流与多智能体',
      path: 'chapters/05-workflows-multiagent.html',
      stack: 'Interactive Lab',
      duration: '约 50 分钟',
      takeaway: '看懂多步连跑为何成功率雪崩，学会流水线与多智能体取舍、断点存档，并理清 MCP × A2A 协议分工与并行开发防冲突架构。'
    },
    {
      id: 'ch6',
      num: '06',
      label: '第 06 章',
      phase: 'Phase IV · 生产落地',
      phaseId: 'phase4',
      accent: 'teal',
      title: '从玩具到上线：系统评估、全链路追踪与降本提速',
      shortTitle: 'Evals 与生产落地',
      path: 'chapters/06-evals-production.html',
      stack: 'Interactive Lab',
      duration: '约 45 分钟',
      takeaway: '学会建自动化考卷与过程轨迹评估（Trajectory Eval）、搭建线上 Bad Case 数据飞轮、用模型蒸馏降本 80% 并配齐红队安全护栏。'
    },
    {
      id: 'ch7',
      num: '07',
      label: '第 07 章',
      phase: 'Phase V · 深度综述与面试',
      phaseId: 'phase5',
      accent: 'vermilion',
      title: '向深处走：看懂 Transformer、扩展定律与 2026 大模型全景综述',
      shortTitle: 'LLM 技术全景综述',
      path: 'chapters/07-llm-internals-survey.html',
      stack: '3D Lab',
      duration: '约 60 分钟',
      takeaway: '用 3D 镜头看透自注意力，纵览 GQA/MLA/混合线性长上下文、思考预算、RLVR 与推理蒸馏、PD 分离机房，附 10 篇经典论文精读地图。'
    },
    {
      id: 'ch8',
      num: '08',
      label: '第 08 章',
      phase: 'Phase V · 深度综述与面试',
      phaseId: 'phase5',
      accent: 'vermilion',
      title: 'Agent 前沿综述与面试系统设计实战白板',
      shortTitle: 'Agent 综述与面试',
      path: 'chapters/08-agent-survey-interview.html',
      stack: 'Interactive Simulator',
      duration: '约 65 分钟',
      takeaway: '漫游 28 节点 2022–2026 Agent 演化谱系，看懂 Bitter Lesson 护城河与五大开放难题，亲手打磨系统设计白板、16 道高频真题与 STAR 简历叙事。'
    }
  ];

  /* -------------------- Archival Favicon Injection -------------------- */

  function ensureFavicon() {
    try {
      if (!document.head) return;
      if (document.querySelector('link[rel*="icon"]')) return;
      var link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/svg+xml';
      link.href = resolveHref('assets/mark.svg', isSubPage());
      document.head.appendChild(link);
    } catch (err) {
      // Safe no-op
    }
  }

  ensureFavicon();

  /* -------------------- Storage Helpers -------------------- */

  function readProgress() {
    var base = { completed: {}, quizzes: {}, exploredTerms: {} };
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      if (!parsed.completed || typeof parsed.completed !== 'object' || Array.isArray(parsed.completed)) {
        var map = {};
        if (Array.isArray(parsed.completed)) {
          parsed.completed.forEach(function (id) {
            map[id] = true;
          });
        }
        parsed.completed = map;
      }
      if (!parsed.quizzes || typeof parsed.quizzes !== 'object') {
        parsed.quizzes = {};
      }
      if (!parsed.exploredTerms || typeof parsed.exploredTerms !== 'object') {
        parsed.exploredTerms = {};
      }
      return parsed;
    } catch (err) {
      return base;
    }
  }

  function writeProgress(data, bookmarkOnly) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      // Ignore storage quota / privacy mode errors
    }
    // A page bookmark doesn't change quiz scores or mastery in this tab.
    if (bookmarkOnly) return data;
    try {
      global.dispatchEvent(
        new CustomEvent('ai-course:progress', {
          detail: getCompletionStats(data)
        })
      );
    } catch (err) {
      // Ignore CustomEvent issues
    }
    return data;
  }

  function isChapterCompleted(chapterId) {
    var p = readProgress();
    return Boolean(p.completed && p.completed[chapterId]);
  }

  function setChapterCompleted(chapterId, done) {
    var p = readProgress();
    if (!p.completed) p.completed = {};
    if (done) {
      p.completed[chapterId] = true;
    } else {
      delete p.completed[chapterId];
    }
    p.updatedAt = Date.now();
    writeProgress(p);
    return Boolean(done);
  }

  function markChapterDone(chapterId, done) {
    var val = typeof done === 'boolean' ? done : true;
    return setChapterCompleted(chapterId, val);
  }

  function toggleChapterCompleted(chapterId) {
    return setChapterCompleted(chapterId, !isChapterCompleted(chapterId));
  }

  function markTermExplored(termKey) {
    if (!termKey) return;
    var norm = String(termKey).trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (!AI_GLOSSARY[norm]) return;
    var p = readProgress();
    if (!p.exploredTerms) p.exploredTerms = {};
    if (p.exploredTerms[norm]) return;
    p.exploredTerms[norm] = true;
    p.updatedAt = Date.now();
    writeProgress(p);
  }

  function getExploredTerms() {
    var p = readProgress();
    return p.exploredTerms || {};
  }

  function saveQuizAnswer(quizId, selectedIndex, isCorrect) {
    if (!quizId) return;
    var p = readProgress();
    if (!p.quizzes) p.quizzes = {};
    p.quizzes[quizId] = {
      selected: selectedIndex,
      correct: Boolean(isCorrect),
      updatedAt: Date.now()
    };
    p.updatedAt = Date.now();
    writeProgress(p);
  }

  function getQuizAnswer(quizId) {
    var p = readProgress();
    return (p.quizzes && p.quizzes[quizId]) || null;
  }

  function getCompletionStats(progressObj) {
    var p = progressObj || readProgress();
    var completedCount = 0;
    CHAPTERS.forEach(function (ch) {
      if (p.completed && p.completed[ch.id]) completedCount += 1;
    });
    var quizEntries = Object.keys(p.quizzes || {});
    var quizCorrect = 0;
    quizEntries.forEach(function (key) {
      if (p.quizzes[key] && p.quizzes[key].correct) quizCorrect += 1;
    });
    var exploredMap = p.exploredTerms || {};
    var exploredCount = Object.keys(exploredMap).filter(function (k) {
      return Boolean(AI_GLOSSARY[k] && exploredMap[k]);
    }).length;
    return {
      completedCount: completedCount,
      totalChapters: CHAPTERS.length,
      percent: Math.round((completedCount / CHAPTERS.length) * 100),
      completedMap: p.completed || {},
      quizAnswered: quizEntries.length,
      quizCorrect: quizCorrect,
      quizzes: p.quizzes || {},
      exploredTermsCount: exploredCount,
      totalTermsCount: Object.keys(AI_GLOSSARY).length
    };
  }

  function resetProgress() {
    var p = readProgress();
    p.completed = {};
    p.quizzes = {};
    p.exploredTerms = {};
    delete p.bookmark;
    p.updatedAt = Date.now();
    writeProgress(p);
  }

  // Keep the cover link and the optional lab on the same chapter.
  function getReadingTarget() {
    var data = readProgress();
    var bookmark = data.bookmark;
    var resume = bookmark && CHAPTERS.find(function (chapter) {
      return chapter.id === bookmark.chapter && !data.completed[chapter.id];
    });
    var next = resume || CHAPTERS.find(function (chapter) { return !data.completed[chapter.id]; });
    if (!next) return null;
    var section = resume && typeof bookmark.section === 'string' && /^[a-z0-9-]+$/.test(bookmark.section)
      ? '#' + bookmark.section : '';
    return { chapter: next, section: section };
  }

  // Keep the last section independent of mastery. Opening a chapter does not
  // overwrite a bookmark until the reader reaches its first section.
  function rememberReadingPosition(chapterId) {
    var sections = Array.from(document.querySelectorAll('main section[id]'));
    var previousId;
    var timer;
    function save() {
      clearTimeout(timer);
      var section = sections.filter(function (el) {
        return el.getBoundingClientRect().top <= Math.max(100, global.innerHeight * 0.25);
      }).pop();
      if (!section || section.id === previousId) return;
      previousId = section.id;
      var data = readProgress();
      data.bookmark = { chapter: chapterId, section: section.id };
      writeProgress(data, true);
    }
    global.addEventListener('scroll', function () {
      clearTimeout(timer);
      timer = setTimeout(save, 220);
    }, { passive: true });
    global.addEventListener('pagehide', save);
    global.addEventListener('pageshow', save);
  }

  /* -------------------- Path & Escaping Helpers -------------------- */

  function isSubPage(chapterId) {
    if (chapterId && chapterId !== 'home' && chapterId !== 'index') return true;
    return /\/chapters\//i.test(global.location.pathname || '');
  }

  function resolveHref(targetFromRoot, inSubPage) {
    if (!inSubPage) {
      return targetFromRoot === 'index.html' ? './index.html' : targetFromRoot;
    }
    return '../' + targetFromRoot;
  }

  function glossaryHref(ch, entry, inSub) {
    return resolveHref(ch.path, inSub) + (entry.section ? '#' + entry.section : '');
  }

  function findChapterById(chapterId) {
    for (var i = 0; i < CHAPTERS.length; i++) {
      if (CHAPTERS[i].id === chapterId) return CHAPTERS[i];
    }
    return null;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* -------------------- Whisper-Quiet 52px Editorial Navbar + Glossary Drawer -------------------- */

  var glossaryDrawerController = null;

  function mountGlossaryDrawer(chapterId) {
    if (document.getElementById('ai-glossary-drawer')) return glossaryDrawerController;

    var inSub = isSubPage(chapterId);
    var allKeys = Object.keys(AI_GLOSSARY);

    var backdrop = document.createElement('div');
    backdrop.className = 'glossary-backdrop';
    backdrop.id = 'ai-glossary-backdrop';

    var drawer = document.createElement('aside');
    drawer.className = 'glossary-drawer';
    drawer.id = 'ai-glossary-drawer';
    drawer.setAttribute('aria-label', 'ai-rookie 术语词典');
    drawer.setAttribute('aria-hidden', 'true');

    drawer.innerHTML =
      '<div class="glossary-drawer-head">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;">' +
          '<div>' +
            '<div style="font-family:var(--font-serif);font-size:1.08rem;font-weight:700;color:#1C1917;">ai-rookie 术语词典</div>' +
            '<div id="ai-glossary-counter" class="tabular-nums" style="font-family:var(--font-mono);font-size:0.73rem;color:#78716C;margin-top:0.1rem;">已探索 0 / ' + allKeys.length + ' 词条</div>' +
          '</div>' +
          '<button type="button" id="ai-glossary-close" aria-label="关闭术语词典" style="border:1px solid #DCD5C7;background:#FAF8F4;color:#57534E;width:30px;height:30px;border-radius:6px;cursor:pointer;font-size:1.05rem;line-height:1;">×</button>' +
        '</div>' +
        '<div style="width:100%;height:3px;border-radius:9999px;background:#E6E0D5;overflow:hidden;margin-top:0.6rem;">' +
          '<div id="ai-glossary-progress-bar" style="height:100%;width:0%;background:#0F766E;transition:width 0.25s ease;"></div>' +
        '</div>' +
        '<div class="glossary-search-wrap">' +
          '<input type="search" id="ai-glossary-search" class="glossary-search-input" placeholder="搜中文、英文或概念（如 API / 沙箱 / MLA / 幻觉）…" autocomplete="off" />' +
        '</div>' +
      '</div>' +
      '<div class="glossary-cat-strip" id="ai-glossary-cats" role="tablist" aria-label="按分类筛选词条"></div>' +
      '<div class="glossary-list" id="ai-glossary-list"></div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    var searchInput = drawer.querySelector('#ai-glossary-search');
    var catsEl = drawer.querySelector('#ai-glossary-cats');
    var listEl = drawer.querySelector('#ai-glossary-list');
    var counterEl = drawer.querySelector('#ai-glossary-counter');
    var progressBarEl = drawer.querySelector('#ai-glossary-progress-bar');
    var closeBtn = drawer.querySelector('#ai-glossary-close');

    var activeCategory = '全部';
    var searchQuery = '';

    function renderCats() {
      catsEl.innerHTML = GLOSSARY_CATEGORIES.map(function (cat) {
        var isCur = cat === activeCategory;
        return (
          '<button type="button" class="glossary-cat-btn' + (isCur ? ' is-active' : '') + '" data-gcat="' + escapeHtml(cat) + '" role="tab" aria-selected="' + (isCur ? 'true' : 'false') + '">' +
            escapeHtml(cat) +
          '</button>'
        );
      }).join('');
    }

    function renderList() {
      var explored = getExploredTerms();
      var stats = getCompletionStats();
      if (counterEl) {
        counterEl.textContent = '已探索 ' + stats.exploredTermsCount + ' / ' + stats.totalTermsCount + ' 词条';
      }
      if (progressBarEl) {
        var pct = stats.totalTermsCount ? Math.round((stats.exploredTermsCount / stats.totalTermsCount) * 100) : 0;
        progressBarEl.style.width = pct + '%';
      }

      var q = searchQuery.trim().toLowerCase();
      var matched = allKeys.filter(function (k) {
        var item = AI_GLOSSARY[k];
        if (!item) return false;
        if (activeCategory !== '全部' && item.category !== activeCategory) return false;
        if (!q) return true;
        var hay = (k + ' ' + item.title + ' ' + item.oneLiner + ' ' + (item.analogy || '') + ' ' + (item.category || '')).toLowerCase();
        return hay.indexOf(q) >= 0;
      });

      if (!matched.length) {
        listEl.innerHTML =
          '<div style="text-align:center;padding:2.5rem 1rem;color:#78716C;font-size:0.88rem;">' +
            '没有找到匹配 “' + escapeHtml(searchQuery) + '” 的词条，试试搜索简短关键词（如 Token、RAG、MCP）。' +
          '</div>';
        return;
      }

      listEl.innerHTML = matched.map(function (k) {
        var item = AI_GLOSSARY[k];
        var isExp = Boolean(explored[k]);
        var ch = item.chapter ? findChapterById(item.chapter) : null;
        var chHtml = ch
          ? '<a href="' + glossaryHref(ch, item, inSub) + '" class="term-popover-link" style="font-size:0.74rem;">→ 见' + escapeHtml(ch.label) + '详解</a>'
          : '';

        return (
          '<article class="glossary-item' + (isExp ? ' is-explored' : '') + '" data-gkey="' + escapeHtml(k) + '">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.35rem;">' +
              '<span class="term-popover-cat">' + escapeHtml(item.category || '术语') + '</span>' +
              '<span style="font-family:var(--font-mono);font-size:0.7rem;color:' + (isExp ? '#0F766E' : '#A8A29E') + ';">' +
                (isExp ? '✓ 已探索' : escapeHtml(k.toUpperCase())) +
              '</span>' +
            '</div>' +
            '<div style="font-family:var(--font-serif);font-size:0.96rem;font-weight:700;color:#1C1917;margin-bottom:0.3rem;">' +
              escapeHtml(item.title) +
            '</div>' +
            '<p style="margin:0;font-size:0.85rem;line-height:1.68;color:#3F3B36;">' +
              escapeHtml(item.oneLiner) +
            '</p>' +
            (item.analogy
              ? '<div class="term-popover-analogy" style="margin-top:0.55rem;"><strong>生活类比：</strong>' + escapeHtml(item.analogy) + '</div>'
              : '') +
            (chHtml
              ? '<div style="margin-top:0.55rem;text-align:right;">' + chHtml + '</div>'
              : '') +
          '</article>'
        );
      }).join('');
    }

    function openDrawer(prefillQuery) {
      if (typeof prefillQuery === 'string') {
        searchQuery = prefillQuery;
        searchInput.value = prefillQuery;
      }
      renderCats();
      renderList();
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      var trigger = document.getElementById('ai-course-glossary-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', 'true');
      searchInput.focus({ preventScroll: true });
    }

    function closeDrawer() {
      if (!drawer.classList.contains('is-open')) return;
      var trigger = document.getElementById('ai-course-glossary-trigger');
      if (trigger) {
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus({ preventScroll: true });
      }
      backdrop.classList.remove('is-open');
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
    }

    catsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-gcat]');
      if (!btn) return;
      activeCategory = btn.getAttribute('data-gcat') || '全部';
      renderCats();
      renderList();
    });

    listEl.addEventListener('click', function (e) {
      var card = e.target.closest('[data-gkey]');
      if (!card) return;
      var k = card.getAttribute('data-gkey');
      if (k) {
        markTermExplored(k);
        card.classList.add('is-explored');
      }
      if (e.target.closest('a') && !e.ctrlKey && !e.metaKey && !e.shiftKey) closeDrawer();
    });

    searchInput.addEventListener('input', function () {
      searchQuery = searchInput.value || '';
      renderList();
    });

    closeBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    global.addEventListener('ai-course:progress', function () {
      if (drawer.classList.contains('is-open')) renderList();
    });

    glossaryDrawerController = {
      open: openDrawer,
      close: closeDrawer,
      toggle: function () {
        if (drawer.classList.contains('is-open')) closeDrawer();
        else openDrawer();
      }
    };
    return glossaryDrawerController;
  }

  function mountTopNavigation(chapterId) {
    if (document.querySelector('.course-navbar')) return;

    var inSub = isSubPage(chapterId);
    var currentIdx = CHAPTERS.findIndex(function (c) {
      return c.id === chapterId;
    });
    var currentChapter = currentIdx >= 0 ? CHAPTERS[currentIdx] : null;
    var homeHref = resolveHref('index.html', inSub);

    var nav = document.createElement('nav');
    nav.className = 'course-navbar';
    nav.setAttribute('aria-label', '课程导航');

    var mark = resolveHref('assets/mark.svg', inSub);
    var crumb = currentChapter
      ? currentChapter.label + ' · ' + currentChapter.shortTitle
      : '面向非计算机专业读者的交互式读本';
    var mastery = currentChapter
      ? '<button type="button" class="course-mastery-btn" data-role="mastery-toggle" data-chapter-id="' + currentChapter.id + '">' +
          '<span class="mastery-icon">○</span><span class="mastery-label">标为已学</span>' +
        '</button>'
      : '';

    nav.innerHTML =
      '<div class="course-navbar-inner">' +
        '<a class="course-brand" href="' + homeHref + '" aria-label="ai-rookie 首页">' +
          '<img src="' + mark + '" alt="" width="34" height="34">ai-rookie' +
        '</a>' +
        '<span class="course-nav-crumb">' + escapeHtml(crumb) + '</span>' +
        '<div class="course-lab-slot"></div>' +
        '<div class="course-nav-actions">' +
          '<button type="button" class="course-nav-btn" id="ai-course-glossary-trigger" aria-expanded="false" aria-controls="ai-glossary-drawer" aria-label="搜索术语词典" aria-keyshortcuts="/" title="搜索术语词典 (/)">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg>' +
            '<span>术语词典</span><kbd>/</kbd>' +
          '</button>' +
          '<button type="button" class="course-nav-btn" id="ai-course-drawer-trigger" aria-expanded="false" aria-controls="ai-course-drawer" aria-label="查看目录与阅读进度">' +
            '<svg class="nav-menu-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg>' +
            '<span class="nav-ring" aria-hidden="true"></span>' +
            '<span>目录</span>' +
            '<span class="font-mono tabular-nums" data-role="nav-progress-count">0/8</span>' +
            '<svg class="nav-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
          '</button>' +
          mastery +
          '<div class="course-drawer" id="ai-course-drawer"></div>' +
        '</div>' +
      '</div>' +
      '<div class="course-progress-track" aria-hidden="true"><div class="course-progress-bar" id="ai-course-scroll-bar"></div></div>';

    document.body.prepend(nav);

    var drawerEl = nav.querySelector('#ai-course-drawer');
    var triggerEl = nav.querySelector('#ai-course-drawer-trigger');
    var glossaryTriggerEl = nav.querySelector('#ai-course-glossary-trigger');
    var gDrawer = mountGlossaryDrawer(chapterId);

    function renderDrawer() {
      var stats = getCompletionStats();
      var html =
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:0.25rem 0.55rem 0.65rem;border-bottom:1px solid #E6E0D5;margin-bottom:0.4rem;">' +
          '<div>' +
            '<div style="font-size:0.82rem;font-weight:600;color:#1C1917;">全书 8 章目录</div>' +
            '<div class="tabular-nums" style="font-size:0.72rem;color:#78716C;font-family:var(--font-mono);">已学 ' +
              stats.completedCount + ' / ' + stats.totalChapters + ' 章（' + stats.percent + '%）</div>' +
          '</div>' +
          '<a href="' + homeHref + '" style="font-size:0.76rem;color:#1D4ED8;text-decoration:none;font-weight:500;">回到首页 →</a>' +
        '</div>';

      CHAPTERS.forEach(function (ch) {
        var done = Boolean(stats.completedMap[ch.id]);
        var isCur = ch.id === chapterId;
        var href = resolveHref(ch.path, inSub);
        html +=
          '<a href="' + href + '" class="course-drawer-item' + (isCur ? ' is-current' : '') + '" >' +
            '<span class="course-drawer-check' + (done ? ' is-done' : '') + '">' + (done ? '✓' : ch.num) + '</span>' +
            '<span style="min-width:0;flex:1;">' +
              '<span style="display:block;font-size:0.7rem;color:#78716C;font-family:var(--font-mono);">' +
                escapeHtml(ch.label + ' · ' + ch.phase) +
              '</span>' +
              '<span style="display:block;font-size:0.84rem;font-weight:600;color:#1C1917;line-height:1.45;margin-top:0.1rem;">' +
                escapeHtml(ch.title) +
              '</span>' +
            '</span>' +
          '</a>';
      });
      drawerEl.innerHTML = html;
    }

    function setDrawerOpen(open) {
      drawerEl.classList.toggle('is-open', open);
      triggerEl.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) renderDrawer();
    }

    if (glossaryTriggerEl && gDrawer) {
      glossaryTriggerEl.addEventListener('click', function (e) {
        e.stopPropagation();
        setDrawerOpen(false);
        gDrawer.toggle();
      });
    }

    triggerEl.addEventListener('click', function (e) {
      e.stopPropagation();
      if (gDrawer) gDrawer.close();
      setDrawerOpen(!drawerEl.classList.contains('is-open'));
    });

    document.addEventListener('click', function (e) {
      if (drawerEl.classList.contains('is-open') && (!drawerEl.contains(e.target) || e.target.closest('a'))) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.defaultPrevented &&
          !e.target.closest('input,textarea,select,[contenteditable],dialog') && !document.querySelector('.ll-drawer.is-open, .glossary-drawer.is-open')) {
        e.preventDefault();
        setDrawerOpen(false);
        gDrawer.open();
      }
      if (e.key === 'Escape' && drawerEl.classList.contains('is-open')) {
        setDrawerOpen(false);
        triggerEl.focus();
      }
    });

    var barEl = document.getElementById('ai-course-scroll-bar');
    var ticking = false;
    function updateScrollProgress() {
      ticking = false;
      if (!barEl) return;
      var scrollTop = global.scrollY || document.documentElement.scrollTop || 0;
      var docHeight = Math.max(1, document.documentElement.scrollHeight - global.innerHeight);
      var pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      barEl.style.width = pct.toFixed(2) + '%';
    }
    global.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          global.requestAnimationFrame(updateScrollProgress);
        }
      },
      { passive: true }
    );
    updateScrollProgress();
    renderDrawer();

    syncMasteryUI(chapterId);
    global.addEventListener('ai-course:progress', function () {
      syncMasteryUI(chapterId);
      if (drawerEl.classList.contains('is-open')) renderDrawer();
    });
  }

  function syncMasteryUI(chapterId) {
    var stats = getCompletionStats();
    var ring = document.querySelector('.nav-ring');
    if (ring) ring.style.setProperty('--done', stats.percent + '%');

    document.querySelectorAll('[data-role="nav-progress-count"]').forEach(function (el) {
      el.textContent = stats.completedCount + '/' + stats.totalChapters;
    });

    if (chapterId && chapterId !== 'home' && chapterId !== 'index') {
      var done = Boolean(stats.completedMap[chapterId]);
      document.querySelectorAll('[data-role="mastery-toggle"]').forEach(function (btn) {
        if (btn.dataset.chapterId && btn.dataset.chapterId !== chapterId) return;
        btn.classList.toggle('is-completed', done);
        btn.setAttribute('aria-pressed', done ? 'true' : 'false');
        btn.title = done ? '取消本章已学' : '标为已学';
        btn.setAttribute('aria-label', btn.title);
        var icon = btn.querySelector('.mastery-icon');
        var label = btn.querySelector('.mastery-label');
        if (icon) icon.textContent = done ? '✓' : '○';
        if (label) label.textContent = done ? '本章已学' : '标为已学';
      });
    }

    document.querySelectorAll('[data-role="footer-progress-bar"]').forEach(function (el) {
      el.style.width = stats.percent + '%';
    });
    document.querySelectorAll('[data-role="footer-progress-text"]').forEach(function (el) {
      el.textContent = '总进度：已学 ' + stats.completedCount + ' / ' + stats.totalChapters + ' 章（' + stats.percent + '%）';
    });
  }

  /* -------------------- Chapter Footer Navigation -------------------- */

  function mountChapterFooter(chapterId) {
    var container = document.getElementById('chapter-footer-nav');
    if (!container) return;

    var idx = CHAPTERS.findIndex(function (c) {
      return c.id === chapterId;
    });
    if (idx < 0) return;

    var inSub = isSubPage(chapterId);
    var cur = CHAPTERS[idx];
    var prev = idx > 0 ? CHAPTERS[idx - 1] : null;
    var next = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;
    var homeHref = resolveHref('index.html', inSub);
    var stats = getCompletionStats();

    var prevCardHtml = prev
      ? '<a href="' + resolveHref(prev.path, inSub) + '" class="chapter-nav-card">' +
          '<span style="font-size:0.74rem;font-family:var(--font-mono);color:#78716C;">← 上一章 · ' + escapeHtml(prev.label) + '</span>' +
          '<span style="font-family:var(--font-serif);font-size:1.02rem;font-weight:700;color:#1C1917;line-height:1.45;">' + escapeHtml(prev.title) + '</span>' +
          '<span style="font-size:0.78rem;color:#78716C;">' + escapeHtml(prev.phase) + '</span>' +
        '</a>'
      : '<a href="' + homeHref + '" class="chapter-nav-card">' +
          '<span style="font-size:0.74rem;font-family:var(--font-mono);color:#78716C;">← 回到首页</span>' +
          '<span style="font-family:var(--font-serif);font-size:1.02rem;font-weight:700;color:#1C1917;line-height:1.45;">ai-rookie 导读与全书目录</span>' +
          '<span style="font-size:0.78rem;color:#78716C;">5 阶段 · 8 章节交互读本</span>' +
        '</a>';

    var nextCardHtml = next
      ? '<a href="' + resolveHref(next.path, inSub) + '" class="chapter-nav-card is-next">' +
          '<span style="font-size:0.74rem;font-family:var(--font-mono);color:#1D4ED8;">下一章 · ' + escapeHtml(next.label) + ' →</span>' +
          '<span style="font-family:var(--font-serif);font-size:1.02rem;font-weight:700;color:#1C1917;line-height:1.45;">' + escapeHtml(next.title) + '</span>' +
          '<span style="font-size:0.78rem;color:#78716C;">' + escapeHtml(next.phase) + '</span>' +
        '</a>'
      : '<a href="' + homeHref + '" class="chapter-nav-card is-next">' +
          '<span style="font-size:0.74rem;font-family:var(--font-mono);color:#0F766E;">全书完结 · 回到总览 →</span>' +
          '<span style="font-family:var(--font-serif);font-size:1.02rem;font-weight:700;color:#1C1917;line-height:1.45;">查看你的全书掌握进度</span>' +
          '<span style="font-size:0.78rem;color:#78716C;">随时回顾任意实验与面试白板</span>' +
        '</a>';

    container.innerHTML =
      '<div class="chapter-footer-shell">' +
        '<div class="chapter-footer-mastery">' +
          '<div style="flex:1 1 260px;">' +
            '<div style="font-size:0.74rem;font-family:var(--font-mono);color:#1D4ED8;margin-bottom:0.2rem;">' +
              escapeHtml(cur.label + ' · ' + cur.phase) +
            '</div>' +
            '<div style="font-family:var(--font-serif);font-size:1.08rem;font-weight:700;color:#1C1917;margin-bottom:0.5rem;">' +
              '读完这一章的实验和自测题了吗？' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:0.75rem;">' +
              '<div style="flex:1;max-width:240px;height:5px;border-radius:9999px;background:#E6E0D5;overflow:hidden;">' +
                '<div data-role="footer-progress-bar" style="height:100%;width:' + stats.percent + '%;background:#1D4ED8;border-radius:9999px;transition:width 0.3s ease;"></div>' +
              '</div>' +
              '<span data-role="footer-progress-text" class="tabular-nums" style="font-size:0.76rem;font-family:var(--font-mono);color:#57534E;">' +
                '总进度：已学 ' + stats.completedCount + ' / ' + stats.totalChapters + ' 章（' + stats.percent + '%）' +
              '</span>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="course-mastery-btn" style="height:38px;padding:0 1.15rem;font-size:0.86rem;" data-role="mastery-toggle" data-chapter-id="' + cur.id + '">' +
            '<span class="mastery-icon">○</span>' +
            '<span class="mastery-label">标为已学</span>' +
          '</button>' +
        '</div>' +
        '<div class="chapter-footer-grid">' +
          prevCardHtml +
          nextCardHtml +
        '</div>' +
      '</div>';

    syncMasteryUI(chapterId);
  }

  function bindMasteryButtons(chapterId) {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-role="mastery-toggle"]');
      if (!btn) return;
      var targetId = btn.dataset.chapterId || chapterId;
      if (!targetId) return;
      toggleChapterCompleted(targetId);
    });
  }

  /* -------------------- Safe Prose Auto-Annotator -------------------- */

  var SKIP_TAGS = {
    H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1,
    A: 1, BUTTON: 1, CODE: 1, PRE: 1, SVG: 1,
    SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, LABEL: 1
  };

  var SKIP_SELECTOR = '.term, .katex, .code-block, .code-annotated, .stage-frame, .tp-dfwv, .quiz-options, .interview-trigger, .term-popover, .glossary-drawer, [data-no-glossary]';

  function isAsciiWordChar(ch) {
    return Boolean(ch && /[A-Za-z0-9_]/.test(ch));
  }

  function shouldSkipAncestor(node, stopEl) {
    var cur = node.parentElement;
    while (cur && cur !== stopEl) {
      if (SKIP_TAGS[cur.tagName]) return true;
      if (cur.matches && cur.matches(SKIP_SELECTOR)) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function findSectionScope(el) {
    return el.closest('section') || el.closest('article') || el.closest('main') || document.body;
  }

  function autoAnnotateGlossary() {
    var mainEl = document.querySelector('main');
    if (!mainEl) return;

    // Collect already-annotated keys per section so we never duplicate within a section
    var scopeMap = new WeakMap();
    function getSeenSet(scope) {
      var set = scopeMap.get(scope);
      if (!set) {
        set = Object.create(null);
        scope.querySelectorAll('.term[data-term]').forEach(function (t) {
          var k = (t.getAttribute('data-term') || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
          if (k) set[k] = true;
        });
        scopeMap.set(scope, set);
      }
      return set;
    }

    var blocks = mainEl.querySelectorAll('p, li');
    blocks.forEach(function (block) {
      if (block.closest(SKIP_SELECTOR)) return;
      var scope = findSectionScope(block);
      var seenInScope = getSeenSet(scope);

      // Snapshot text nodes in this block before DOM splits
      var walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null);
      var textNodes = [];
      var tn;
      while ((tn = walker.nextNode())) {
        if (tn.nodeValue && tn.nodeValue.trim().length >= 2 && !shouldSkipAncestor(tn, block)) {
          textNodes.push(tn);
        }
      }

      textNodes.forEach(function (textNode) {
        var currentNodes = [textNode];
        for (var r = 0; r < AUTO_ANNOTATE_RULES.length; r++) {
          var rule = AUTO_ANNOTATE_RULES[r];
          if (seenInScope[rule.key] || !AI_GLOSSARY[rule.key]) continue;

          var kw = rule.kw;
          var kwLower = kw.toLowerCase();
          var matched = false;

          for (var nIdx = 0; nIdx < currentNodes.length; nIdx++) {
            var node = currentNodes[nIdx];
            var text = node.nodeValue || '';
            if (text.length < kw.length) continue;

            var searchFrom = 0;
            var textLower = text.toLowerCase();
            while (searchFrom <= text.length - kw.length) {
              var pos = textLower.indexOf(kwLower, searchFrom);
              if (pos < 0) break;

              var prevCh = pos > 0 ? text.charAt(pos - 1) : '';
              var nextCh = pos + kw.length < text.length ? text.charAt(pos + kw.length) : '';
              // Guard against matching inside a larger English identifier (e.g., API inside Rapid)
              var kwStartsAscii = isAsciiWordChar(kw.charAt(0));
              var kwEndsAscii = isAsciiWordChar(kw.charAt(kw.length - 1));
              var boundaryOk = (!kwStartsAscii || !isAsciiWordChar(prevCh)) && (!kwEndsAscii || !isAsciiWordChar(nextCh));

              if (boundaryOk) {
                var beforeStr = text.slice(0, pos);
                var matchStr = text.slice(pos, pos + kw.length);
                var afterStr = text.slice(pos + kw.length);

                var span = document.createElement('span');
                span.className = 'term';
                span.setAttribute('data-term', rule.key);
                span.setAttribute('data-auto-term', '1');
                span.setAttribute('tabindex', '0');
                span.textContent = matchStr;

                var parent = node.parentNode;
                if (!parent) break;
                var replacements = [];
                if (beforeStr) {
                  var beforeNode = document.createTextNode(beforeStr);
                  parent.insertBefore(beforeNode, node);
                  replacements.push(beforeNode);
                }
                parent.insertBefore(span, node);
                if (afterStr) {
                  var afterNode = document.createTextNode(afterStr);
                  parent.insertBefore(afterNode, node);
                  replacements.push(afterNode);
                }
                parent.removeChild(node);

                // Replace split node in local scan list
                currentNodes.splice.apply(currentNodes, [nIdx, 1].concat(replacements));
                seenInScope[rule.key] = true;
                matched = true;
                break;
              }
              searchFrom = pos + kw.length;
            }
            if (matched) break;
          }
        }
      });
    });
  }

  /* -------------------- Interactive .term Popovers (Hover Preview + Click-to-Pin) -------------------- */

  var glossaryBound = false;

  function lookupGlossaryEntry(el) {
    var rawKey = el.getAttribute('data-term') || '';
    var normKey = rawKey.trim().toLowerCase().replace(/[\s-]+/g, '_');
    var entry = AI_GLOSSARY[normKey] || AI_GLOSSARY[rawKey.trim().toLowerCase()] || null;
    var tip = el.getAttribute('data-tip') || '';
    var customAnalogy = el.getAttribute('data-analogy') || '';
    var customTitle = el.getAttribute('data-title') || '';

    if (entry) {
      return {
        normKey: normKey,
        key: rawKey || normKey,
        title: customTitle || entry.title,
        category: entry.category || '核心术语',
        chapter: entry.chapter || null,
        section: entry.section,
        oneLiner: tip || entry.oneLiner,
        analogy: customAnalogy || entry.analogy
      };
    }
    if (tip) {
      return {
        normKey: '',
        key: rawKey || '术语',
        title: customTitle || (el.textContent || '').trim(),
        category: '术语说明',
        chapter: null,
        oneLiner: tip,
        analogy: customAnalogy
      };
    }
    return null;
  }

  function initGlossaryPopovers(chapterId) {
    document.querySelectorAll('.term').forEach(function (el) {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      if (el.tagName === 'SPAN') el.setAttribute('role', 'button');
    });

    if (glossaryBound) return;
    glossaryBound = true;

    var inSub = isSubPage(chapterId);
    var popover = document.createElement('div');
    popover.className = 'term-popover';
    popover.id = 'ai-term-popover';
    popover.setAttribute('role', 'dialog');
    popover.setAttribute('aria-label', '术语解释卡片');
    document.body.appendChild(popover);

    var activeTermEl = null;
    var isPinned = false;
    var hideTimer = null;
    var exploreTimer = null;

    function clearTimers() {
      if (hideTimer) {
        global.clearTimeout(hideTimer);
        hideTimer = null;
      }
      if (exploreTimer) {
        global.clearTimeout(exploreTimer);
        exploreTimer = null;
      }
    }

    function hidePopover() {
      clearTimers();
      isPinned = false;
      popover.classList.remove('is-open', 'is-pinned');
      if (activeTermEl) {
        activeTermEl.classList.remove('is-active');
        activeTermEl = null;
      }
    }

    function positionPopover(targetEl) {
      if (!targetEl || !document.body.contains(targetEl)) return;
      var rect = targetEl.getBoundingClientRect();
      var vw = global.innerWidth || document.documentElement.clientWidth || 1280;
      var vh = global.innerHeight || document.documentElement.clientHeight || 800;
      var margin = 12;

      var popRect = popover.getBoundingClientRect();
      var pw = popRect.width || 350;
      var ph = popRect.height || 165;

      var left = rect.left + rect.width * 0.5 - pw * 0.5;
      var column = targetEl.closest('.cover-intro, .chapter-hero, .prose-zh');
      var bounds = column && column.getBoundingClientRect();
      if (column && column.classList.contains('cover-intro')) left = Math.max(bounds.left, left);
      left = Math.max(margin, Math.min(vw - pw - margin, left));

      var spaceBelow = vh - rect.bottom - margin;
      var spaceAbove = rect.top - 60;
      var top;
      if (spaceBelow >= ph + 8 || spaceBelow >= spaceAbove) {
        top = rect.bottom + 8;
      } else {
        top = rect.top - ph - 8;
      }
      // A pinned definition can sit next to the text when the page is wide enough.
      if (isPinned && bounds && bounds.right + 20 + pw <= vw - margin) {
        left = bounds.right + 20;
        top = column.classList.contains('cover-intro') ? bounds.top : rect.top - 16;
      }
      top = Math.max(68, Math.min(vh - ph - margin, top));

      popover.style.left = Math.round(left) + 'px';
      popover.style.top = Math.round(top) + 'px';
    }

    function showPopover(termEl, pin) {
      clearTimers();
      var data = lookupGlossaryEntry(termEl);
      if (!data) return;

      if (activeTermEl && activeTermEl !== termEl) {
        activeTermEl.classList.remove('is-active');
      }
      activeTermEl = termEl;
      isPinned = Boolean(pin);
      termEl.classList.add('is-active');

      var ch = data.chapter ? findChapterById(data.chapter) : null;
      var curId = (global.AI_COURSE && global.AI_COURSE.currentChapterId) || chapterId;
      var chLinkHtml = '';
      if (ch && ch.id !== curId) {
        chLinkHtml =
          '<a href="' + glossaryHref(ch, data, inSub) + '" class="term-popover-link">→ 在' + escapeHtml(ch.label) + '精讲</a>';
      } else if (ch) {
        chLinkHtml = '<span style="color:#78716C;font-family:var(--font-mono);">本章核心概念</span>';
      }

      var rightTopHtml = isPinned
        ? '<div style="display:flex;align-items:center;gap:0.35rem;">' +
            '<span class="term-popover-pin-hint">已固定 · Esc 关闭</span>' +
            '<button type="button" class="term-popover-close" data-role="close-popover" aria-label="关闭卡片">×</button>' +
          '</div>'
        : '<span class="term-popover-pin-hint">点击可固定</span>';

      var analogyHtml = data.analogy
        ? '<div class="term-popover-analogy"><strong>生活类比：</strong>' + escapeHtml(data.analogy) + '</div>'
        : '';

      popover.innerHTML =
        '<div class="term-popover-meta">' +
          '<span class="term-popover-cat">' + escapeHtml(data.category) + '</span>' +
          rightTopHtml +
        '</div>' +
        '<div class="term-popover-header">' +
          '<span class="term-popover-title">' + escapeHtml(data.title) + '</span>' +
        '</div>' +
        '<p class="term-popover-desc">' + escapeHtml(data.oneLiner) + '</p>' +
        analogyHtml +
        '<div class="term-popover-footer">' +
          chLinkHtml +
          '<button type="button" data-role="open-full-glossary" style="border:0;background:transparent;color:#57534E;cursor:pointer;font-size:0.74rem;padding:0;">打开完整词典 ↗</button>' +
        '</div>';

      popover.classList.add('is-open');
      popover.classList.toggle('is-pinned', isPinned);
      positionPopover(termEl);

      if (data.normKey) {
        if (isPinned) {
          markTermExplored(data.normKey);
        } else {
          exploreTimer = global.setTimeout(function () {
            markTermExplored(data.normKey);
          }, 220);
        }
      }
    }

    function scheduleHide() {
      if (isPinned) return;
      clearTimers();
      hideTimer = global.setTimeout(hidePopover, 160);
    }

    document.addEventListener('mouseover', function (e) {
      if (isPinned) return;
      var termEl = e.target.closest('.term');
      if (termEl) {
        showPopover(termEl, false);
      }
    });

    document.addEventListener('mouseout', function (e) {
      if (isPinned) return;
      var termEl = e.target.closest('.term');
      if (termEl) {
        var related = e.relatedTarget;
        if (related && (popover.contains(related) || termEl.contains(related))) return;
        scheduleHide();
      }
    });

    popover.addEventListener('mouseenter', function () {
      if (hideTimer) {
        global.clearTimeout(hideTimer);
        hideTimer = null;
      }
    });
    popover.addEventListener('mouseleave', scheduleHide);

    popover.addEventListener('click', function (e) {
      if (e.target.closest('[data-role="close-popover"]')) {
        hidePopover();
        return;
      }
      if (e.target.closest('[data-role="open-full-glossary"]')) {
        hidePopover();
        if (glossaryDrawerController) glossaryDrawerController.open('');
      }
    });

    document.addEventListener('click', function (e) {
      var termEl = e.target.closest('.term');
      if (termEl) {
        e.stopPropagation();
        if (activeTermEl === termEl && isPinned && popover.classList.contains('is-open')) {
          hidePopover();
        } else {
          showPopover(termEl, true);
        }
        return;
      }
      if (!popover.contains(e.target) && popover.classList.contains('is-open')) {
        hidePopover();
      }
    });

    document.addEventListener('focusin', function (e) {
      if (isPinned) return;
      var termEl = e.target.closest && e.target.closest('.term');
      if (termEl) showPopover(termEl, false);
    });

    document.addEventListener('focusout', function (e) {
      if (e.target.matches('.term') && !popover.contains(e.relatedTarget)) scheduleHide();
    });

    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('span.term')) {
        e.preventDefault();
        if (!e.repeat) e.target.click();
      }
      if (e.key === 'Escape' && popover.classList.contains('is-open')) {
        hidePopover();
      }
    });

    global.addEventListener(
      'scroll',
      function () {
        if (activeTermEl && popover.classList.contains('is-open')) {
          positionPopover(activeTermEl);
        }
      },
      { passive: true }
    );

    global.addEventListener('resize', function () {
      if (activeTermEl && popover.classList.contains('is-open')) {
        positionPopover(activeTermEl);
      }
    });
  }

  /* -------------------- Interview Accordions -------------------- */

  function initInterviewCards() {
    var cards = document.querySelectorAll('.interview-card');
    cards.forEach(function (card) {
      if (card.dataset.aiCourseAccordion === '1') return;
      card.dataset.aiCourseAccordion = '1';

      var trigger = card.querySelector('.interview-trigger');
      if (!trigger) return;

      var isInitiallyOpen = card.classList.contains('is-open');
      trigger.setAttribute('aria-expanded', isInitiallyOpen ? 'true' : 'false');
      if (trigger.tagName !== 'BUTTON') {
        trigger.setAttribute('role', 'button');
        trigger.setAttribute('tabindex', '0');
      }

      function toggle() {
        var nowOpen = !card.classList.contains('is-open');
        card.classList.toggle('is-open', nowOpen);
        trigger.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
      }

      trigger.addEventListener('click', toggle);
      if (trigger.tagName !== 'BUTTON') {
        trigger.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        });
      }
    });
  }

  /* -------------------- Interactive Quiz Blocks -------------------- */

  function isOptionCorrect(block, opt, idx) {
    if (opt.hasAttribute('data-correct')) {
      var val = String(opt.getAttribute('data-correct')).trim().toLowerCase();
      return val === '' || val === 'true' || val === '1' || val === 'yes';
    }
    var expected = block.getAttribute('data-answer') || block.getAttribute('data-correct');
    if (expected != null && expected !== '') {
      var exp = String(expected).trim().toLowerCase();
      var letter = String.fromCharCode(97 + idx);
      var optIndex = opt.getAttribute('data-index');
      var optKey = opt.getAttribute('data-option') || opt.getAttribute('data-value') || opt.getAttribute('data-key');
      if (exp === String(idx) || exp === letter) return true;
      if (optIndex != null && String(optIndex).trim().toLowerCase() === exp) return true;
      if (optKey != null && String(optKey).trim().toLowerCase() === exp) return true;
    }
    return false;
  }

  function initQuizBlocks(chapterId) {
    var blocks = document.querySelectorAll('.quiz-block');
    blocks.forEach(function (block, blockIdx) {
      if (block.dataset.aiCourseQuiz === '1') return;
      block.dataset.aiCourseQuiz = '1';

      var quizId = block.getAttribute('data-quiz-id') || (chapterId || 'course') + '-q' + (blockIdx + 1);
      var options = Array.prototype.slice.call(block.querySelectorAll('.quiz-opt'));
      var feedbackEl = block.querySelector('.quiz-feedback');
      if (!options.length) return;

      var originalFeedbackHtml = feedbackEl ? feedbackEl.innerHTML.trim() : '';

      function applySelection(selectedIdx, persist) {
        var clickedOpt = options[selectedIdx];
        if (!clickedOpt) return;
        var correct = isOptionCorrect(block, clickedOpt, selectedIdx);

        options.forEach(function (opt, i) {
          opt.classList.remove('is-correct', 'is-wrong');
          if (i === selectedIdx) {
            opt.classList.add(correct ? 'is-correct' : 'is-wrong');
          } else if (!correct && isOptionCorrect(block, opt, i)) {
            opt.classList.add('is-correct');
          }
        });

        if (feedbackEl) {
          feedbackEl.classList.remove('hidden', 'is-correct', 'is-wrong');
          feedbackEl.style.display = '';
          feedbackEl.classList.add('is-visible', correct ? 'is-correct' : 'is-wrong');

          var optFeedback = clickedOpt.getAttribute('data-feedback') || block.getAttribute('data-explain') || '';
          var bodyHtml =
            originalFeedbackHtml ||
            (optFeedback
              ? escapeHtml(optFeedback)
              : correct
                ? '答对了！你已经抓住了这个机制的核心直觉。'
                : '没关系，绿色标出的是正确选项，可以顺着解析再回味一下。');

          var pillHtml =
            '<div class="quiz-status-pill ' + (correct ? 'is-correct' : 'is-wrong') + '">' +
              (correct ? '✓ 回答正确' : '✗ 再想一下（已标出正确答案）') +
            '</div>';

          feedbackEl.innerHTML = pillHtml + '<div>' + bodyHtml + '</div>';
        }

        if (persist) {
          saveQuizAnswer(quizId, selectedIdx, correct);
        }
      }

      options.forEach(function (opt, i) {
        opt.addEventListener('click', function () {
          applySelection(i, true);
        });
      });

      var saved = getQuizAnswer(quizId);
      if (saved && typeof saved.selected === 'number' && options[saved.selected]) {
        applySelection(saved.selected, false);
      }
    });
  }

  /* -------------------- Code Block Copy Buttons -------------------- */

  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  function initCodeCopyButtons() {
    document.querySelectorAll('.code-block, .code-annotated').forEach(function (block) {
      if (block.querySelector('.code-copy-btn') || block.dataset.aiCourseCopy === '1') return;
      var pre = block.querySelector('pre');
      if (!pre) return;
      block.dataset.aiCourseCopy = '1';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy-btn';
      btn.textContent = '复制代码';

      var header = block.querySelector('.code-header, .code-block-header');
      if (header) {
        header.appendChild(btn);
      } else {
        btn.classList.add('code-copy-floating');
        block.appendChild(btn);
      }

      btn.addEventListener('click', function () {
        var codeText = pre.innerText || pre.textContent || '';
        copyTextToClipboard(codeText)
          .then(function () {
            btn.textContent = '已复制 ✓';
            btn.classList.add('is-copied');
            global.setTimeout(function () {
              btn.textContent = '复制代码';
              btn.classList.remove('is-copied');
            }, 1800);
          })
          .catch(function () {
            btn.textContent = '复制失败';
            global.setTimeout(function () {
              btn.textContent = '复制代码';
            }, 1500);
          });
      });
    });
  }

  /* -------------------- KaTeX Auto-Render -------------------- */

  function initKaTeX() {
    if (typeof global.renderMathInElement !== 'function') return;
    try {
      global.renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true }
        ],
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
        throwOnError: false
      });
    } catch (err) {
      // Safe fallback
    }
  }

  // Give canvases a short head start on scroll, without running an entire
  // chapter's animations while the reader is looking at a paragraph.
  function animateWhenVisible(element, draw) {
    var frame = null;
    var observer;
    function tick(now) {
      frame = global.requestAnimationFrame(tick);
      draw(now);
    }
    function pause() {
      if (frame !== null) global.cancelAnimationFrame(frame);
      frame = null;
    }
    if (global.IntersectionObserver) {
      observer = new IntersectionObserver(function (entries) {
        if (!entries[entries.length - 1].isIntersecting) pause();
        else if (frame === null) frame = global.requestAnimationFrame(tick);
      }, { rootMargin: '160px 0px' });
      observer.observe(element);
    } else {
      frame = global.requestAnimationFrame(tick);
    }
    return function () {
      if (observer) observer.disconnect();
      pause();
    };
  }

  /* -------------------- Scrollytelling Controller -------------------- */

  function createScrollyController(options) {
    var opts = options || {};
    var sectionEl =
      typeof opts.sectionSelector === 'string'
        ? document.querySelector(opts.sectionSelector)
        : opts.sectionSelector || document;

    var stepSelector = opts.stepSelector || '.step-card';
    var onStepChange = typeof opts.onStepChange === 'function' ? opts.onStepChange : null;
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;

    if (!sectionEl) {
      return {
        goTo: function () {},
        getActiveIndex: function () { return -1; },
        refresh: function () {},
        destroy: function () {}
      };
    }

    var steps = Array.prototype.slice.call(sectionEl.querySelectorAll(stepSelector));
    if (!steps.length) {
      return {
        goTo: function () {},
        getActiveIndex: function () { return -1; },
        refresh: function () {},
        destroy: function () {}
      };
    }

    var activeIndex = -1;
    var triggers = [];
    var observer = null;
    var clickCleanups = [];

    function activateStep(index, force) {
      var clamped = Math.max(0, Math.min(steps.length - 1, index));
      if (!force && clamped === activeIndex) return;
      activeIndex = clamped;

      steps.forEach(function (el, i) {
        el.classList.toggle('is-active', i === clamped);
      });

      if (onStepChange) {
        onStepChange(clamped, steps[clamped]);
      }
    }

    steps.forEach(function (stepEl, i) {
      var handler = function (e) {
        if (e.target && e.target.closest && e.target.closest('.term')) return;
        activateStep(i, false);
      };
      stepEl.addEventListener('click', handler);
      clickCleanups.push(function () {
        stepEl.removeEventListener('click', handler);
      });
    });

    var hasGsapST = Boolean(global.gsap && global.ScrollTrigger);
    if (hasGsapST) {
      global.gsap.registerPlugin(global.ScrollTrigger);
      steps.forEach(function (stepEl, i) {
        var st = global.ScrollTrigger.create({
          trigger: stepEl,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: function () {
            activateStep(i, false);
          },
          onEnterBack: function () {
            activateStep(i, false);
          },
          onUpdate: function (self) {
            if (onProgress && activeIndex === i) {
              onProgress(i, self.progress, stepEl);
            }
          }
        });
        triggers.push(st);
      });

      global.setTimeout(function () {
        if (global.ScrollTrigger) global.ScrollTrigger.refresh();
      }, 320);
      global.addEventListener('load', function () {
        if (global.ScrollTrigger) global.ScrollTrigger.refresh();
      });
    } else if (typeof global.IntersectionObserver === 'function') {
      observer = new global.IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var idx = steps.indexOf(entry.target);
              if (idx >= 0) activateStep(idx, false);
            }
          });
        },
        {
          rootMargin: '-42% 0px -42% 0px',
          threshold: [0, 0.15, 0.5]
        }
      );
      steps.forEach(function (stepEl) {
        observer.observe(stepEl);
      });
    }

    activateStep(0, true);

    return {
      goTo: function (index, shouldScroll) {
        var clamped = Math.max(0, Math.min(steps.length - 1, index));
        activateStep(clamped, false);
        if (shouldScroll && steps[clamped]) {
          steps[clamped].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      },
      getActiveIndex: function () {
        return activeIndex;
      },
      refresh: function () {
        if (global.ScrollTrigger) global.ScrollTrigger.refresh();
      },
      destroy: function () {
        triggers.forEach(function (st) {
          if (st && typeof st.kill === 'function') st.kill();
        });
        if (observer) observer.disconnect();
        clickCleanups.forEach(function (fn) {
          fn();
        });
      }
    };
  }

  /* -------------------- Live AI Lab Loader -------------------- */

  function loadLiveLabScript(chapterId) {
    if (document.querySelector('script[data-ai-live-lab="1"]')) return;
    try {
      var prefix = isSubPage(chapterId) ? '../' : './';
      var script = document.createElement('script');
      script.src = prefix + 'assets/live-lab.js';
      script.defer = true;
      script.setAttribute('data-ai-live-lab', '1');
      script.onerror = function () {};
      (document.head || document.body || document.documentElement).appendChild(script);
    } catch (err) {
      // Safe fallback
    }
  }

  /* -------------------- Page Initializer -------------------- */

  var masteryBound = false;

  function initPage(options) {
    var opts = options || {};
    var chapterId = opts.chapterId || null;
    if (global.AI_COURSE) {
      global.AI_COURSE.currentChapterId = chapterId || 'index';
    }

    function runInit() {
      ensureFavicon();
      if (global.AI_COURSE) {
        global.AI_COURSE.currentChapterId = chapterId || 'index';
      }
      mountTopNavigation(chapterId);
      if (chapterId && chapterId !== 'home' && chapterId !== 'index') {
        mountChapterFooter(chapterId);
        rememberReadingPosition(chapterId);
      }
      if (!masteryBound) {
        masteryBound = true;
        bindMasteryButtons(chapterId);
      }
      initInterviewCards();
      initQuizBlocks(chapterId);
      initCodeCopyButtons();
      initKaTeX();
      // Run safe auto-annotator AFTER KaTeX so math DOM is never touched
      autoAnnotateGlossary();
      initGlossaryPopovers(chapterId);
      syncMasteryUI(chapterId);
      loadLiveLabScript(chapterId);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runInit, { once: true });
    } else {
      runInit();
    }
  }

  /* -------------------- Public Exports -------------------- */

  // Browsers can restore the portal from the back/forward cache.
  global.addEventListener('pageshow', function (e) {
    if (e.persisted) global.dispatchEvent(new CustomEvent('ai-course:progress', { detail: getCompletionStats() }));
  });
  global.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) global.dispatchEvent(new CustomEvent('ai-course:progress', { detail: getCompletionStats() }));
  });

  global.AI_GLOSSARY = AI_GLOSSARY;

  global.AI_COURSE = {
    STORAGE_KEY: STORAGE_KEY,
    CHAPTERS: CHAPTERS,
    GLOSSARY: AI_GLOSSARY,
    GLOSSARY_CATEGORIES: GLOSSARY_CATEGORIES,
    currentChapterId: 'index',
    initPage: initPage,
    createScrollyController: createScrollyController,
    animateWhenVisible: animateWhenVisible,
    autoAnnotateGlossary: autoAnnotateGlossary,
    openGlossaryDrawer: function (query) {
      if (glossaryDrawerController) glossaryDrawerController.open(query);
    },
    getProgress: readProgress,
    getReadingTarget: getReadingTarget,
    isChapterCompleted: isChapterCompleted,
    setChapterCompleted: setChapterCompleted,
    markChapterDone: markChapterDone,
    toggleChapterCompleted: toggleChapterCompleted,
    markTermExplored: markTermExplored,
    getExploredTerms: getExploredTerms,
    saveQuizAnswer: saveQuizAnswer,
    getQuizAnswer: getQuizAnswer,
    getCompletionStats: getCompletionStats,
    resetProgress: resetProgress
  };
})(window);
