export const DEFAULT_CATEGORIES = [
    {
        "id": "workflow",
        "name": "思考与方案",
        "description": "把需求想透、拆解步骤、比较方案，在动手前先做关键决定。",
        "icon": "compass"
    },
    {
        "id": "code",
        "name": "编码与重构",
        "description": "写更稳、更清晰的代码：类型、边界、结构与必要的注释。",
        "icon": "code"
    },
    {
        "id": "verify",
        "name": "验证与调试",
        "description": "先找根因，再用测试、审查、基准或形式化方法证明它有效。",
        "icon": "shield"
    },
    {
        "id": "express",
        "name": "表达与理解",
        "description": "说人话、讲清原理、写好文档，让别人真正听懂。",
        "icon": "message"
    },
    {
        "id": "context",
        "name": "上下文与协作",
        "description": "守住上下文、交接进度、复盘沉淀，把纠正变成长期规则。",
        "icon": "layers"
    },
    {
        "id": "visual",
        "name": "图表与界面",
        "description": "把结构画出来，把交互做出来：架构图、内联卡片和小工具。",
        "icon": "palette"
    },
    {
        "id": "video",
        "name": "视频与演示",
        "description": "从幻灯片、动态图形到完整短视频，用 HyperFrames 与媒体工具完成。",
        "icon": "play"
    },
    {
        "id": "office",
        "name": "文档与办公",
        "description": "Word、PowerPoint、Excel 等办公文件的创建、编辑、转换与校验。",
        "icon": "file"
    },
    {
        "id": "ai",
        "name": "AI 与百炼",
        "description": "调用阿里云百炼的模型、知识库、训练、部署、沙箱与托管 Agent。",
        "icon": "sparkles"
    },
    {
        "id": "platform",
        "name": "DSH 与插件",
        "description": "使用和扩展 DSH：插件安装更新、官方能力查询、页面与本地诊断。",
        "icon": "plug"
    },
    {
        "id": "other",
        "name": "其他技能",
        "description": "尚未归类的技能，可在卡片上选择更合适的分类。",
        "icon": "box"
    }
];
export const SEED_META = {
    "td-architect": {
        "title": "架构先行",
        "summary": "写代码前先画出类型、函数签名、数据流和模块结构，确认形状正确后再实现。用户说 /架构先行、先设计一下、这个改动该怎么做，或非平凡改动直接编码会锁死错误形状时使用。",
        "example": "先帮我设计订单退款的类型和状态流，确认结构正确后再写代码。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-arena": {
        "title": "多方案竞技",
        "summary": "让多个独立候选方案解决同一个非平凡问题，再选一个为基线，移植落选者最强的部分。用户说 /竞技场、多方案对比、给我几版再选时使用。",
        "example": "针对缓存失效方案，给我三个独立实现，再比较选出最好的。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-automate-me": {
        "title": "定制我的工作模式",
        "summary": "把你反复表现出的工作偏好，沉淀成可长期使用的专属模式。",
        "example": "把我每次先看证据再改代码的偏好，沉淀成一个专属工作模式。",
        "categoryId": "context",
        "origin": "poteto"
    },
    "td-benchmark-checklist": {
        "title": "性能数字验收",
        "summary": "报告或依赖任何性能测量之前，先审查限制因素、配置、调参、错误、可重复性与相关性，确认测到的确实是工作量变化。用户说 /验收基准、变快了多少、看下这个性能数字时使用。",
        "example": "这个接口提速了三倍，帮我审查测量是否可靠、有没有混入缓存影响。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-blast-radius": {
        "title": "变更影响面审查",
        "summary": "改动提交前找出 diff 之外还可能坏在哪里，并用真实运行证明那个「应该没事」的关键假设。用户说 /爆炸半径、这改动能影响什么、帮我审这个小 diff 时使用。",
        "example": "我只改了两行权限判断，帮我查 diff 之外还可能影响哪些入口。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-correct": {
        "title": "纠错变护栏",
        "summary": "把代理在仓库里反复犯的错变成不可能再犯的结构性约束。用户每次纠正后都可使用；也用于 /纠错。优先架构，其次类型、能指出修法的 lint、测试，文档最后。",
        "example": "我又把金额转成浮点数了，请加一道约束，让这类错误别再发生。",
        "categoryId": "context",
        "origin": "poteto"
    },
    "td-create-formal-verification": {
        "title": "建形式化验证",
        "summary": "为 bug 代价最高、测试最难覆盖的关键承诺生成形式化验证技能：选合适工具、证明或检查一条属性、用反例证实检查能失败。用户说 /形式化验证、证明这个不变量、查竞态时使用。",
        "example": "为支付回调的幂等性建一套形式化验证，找出能重复入账的反例。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-create-verification": {
        "title": "建项目验收技能",
        "summary": "为一个项目生成按真实用户路径启动、操作并留证的项目级验收技能。用户说 /建验收技能、这项目怎么证明功能真的能用时使用。",
        "example": "给这个待办应用建一份按真实用户路径操作的验收技能，并附上证据。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-figure-it-out": {
        "title": "自主探索交付",
        "summary": "没有现成套路时，为大迁移、多阶段改动或需要人离开后仍可审计的工作设计可验证剧本，并按假设循环推进。用户说 /摸着石头过河、自己想办法、交给你了时使用。",
        "example": "整个项目从 Jest 迁到 Vitest，没有现成脚本；交给你探索并逐步验证。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-how": {
        "title": "讲讲怎么运行",
        "summary": "讲清某个子系统、功能或代码路径实际如何运行，以及新代码该放哪一层、归谁所有。用户说 /讲讲原理、这是怎么跑的、这个逻辑该放哪时使用。",
        "example": "登录请求从点击按钮到写进会话是怎么跑的？新加审计逻辑该放哪一层？",
        "categoryId": "express",
        "origin": "poteto"
    },
    "td-in-your-own-words": {
        "title": "复述确认需求",
        "summary": "用自己的话复述你认为用户的目标与要解决的问题，确认理解是否一致。用户说 /复述一下我的需求、你听懂了吗时使用。",
        "example": "先别动手，用你自己的话说说，我到底要解决什么问题、有哪些约束。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-interrogate": {
        "title": "对抗式审查",
        "summary": "对抗式审查设计或改动：多个独立视角努力找漏洞，只有能复现或证实的发现才保留。用户说 /对抗审查、挑战一下、找盲点、帮我拆了它时使用。",
        "example": "提交前帮我对抗审查这个并发改动，从多个视角找能复现的竞态和漏洞。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-ketchup": {
        "title": "补课式进度汇报",
        "summary": "用户离开后回来时，用大白话和小型可视化说明这段时间发生了什么变化，并逐项列出等他决定的事，每项从回复本身就能看懂要决定什么。用户说 /跟上进度、我回来啦、现在什么情况时使用。",
        "example": "我刚回来，用大白话讲讲你改了哪些地方，还有哪些决定等我拍板。",
        "categoryId": "context",
        "origin": "poteto"
    },
    "td-ketchup-video": {
        "title": "视频进度汇报",
        "summary": "像 /补课 一样汇报进展，但用带字幕的短视频幻灯片展示发生了什么，等待决定的事项以文字置于视频下方。用户说 /视频补课、做个进度小视频时使用。",
        "example": "把这半小时的修复进展做成带字幕的短视频，等我决定的事项列在下面。",
        "categoryId": "context",
        "origin": "poteto"
    },
    "td-maintain-formal-verification": {
        "title": "维护形式化验证",
        "summary": "代码改动未重跑验证时，把它重新校准到当前代码：读覆盖范围变化、更新模型或证明并重跑，区分验证漂移与真实代码 bug。用户说 /维护形式化验证、模型还忠实吗时使用。",
        "example": "支付并发逻辑改过了，请检查形式化验证是否仍覆盖新代码并更新重跑。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-maintain-verification": {
        "title": "维护验收技能",
        "summary": "定期校准项目的验收技能与功能地图：源码核对每个功能，协调者亲自实跑所有功能，只提交有证据的修正。用户说 /维护验收技能、验收地图过期了时使用。",
        "example": "功能地图过时了：请核对源码、亲自实跑每个功能，并更新验收技能。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-mode": {
        "title": "深度工作法",
        "summary": "先想清楚再动手，少写更稳的代码，用证据验收，并且说人话。",
        "example": "按土豆姐的方法深度重构：先想清楚，少写代码，用真实运行证明有效。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-no-comments": {
        "title": "清理废话注释",
        "summary": "清理注释噪音：删除复述代码的注释与过时说明，只保留读者无法从代码推断的「为什么」、隐藏约束或坑，并尝试把能用结构表达的约束变成代码/测试。用户说 /别写废话注释、清理一下注释时使用。",
        "example": "清理这个模块的注释：只留真正有用的为什么，其余都删掉。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-no-prose": {
        "title": "清理啰嗦说明",
        "summary": "审计面向代理的非结构化说明文字，把可执行规则尽量迁到代码、类型、lint、测试，再通过消融验证砍掉真正无用的段落。用户说 /别堆散文、清理 AGENTS 说明、提示词太啰嗦时使用。",
        "example": "检查这份给代理看的说明，能改成类型和测试约束的规则就别写成散文。",
        "categoryId": "context",
        "origin": "poteto"
    },
    "td-principle-attack-the-premise": {
        "title": "质疑共同前提",
        "summary": "土豆工作法原则·质疑共同前提。适用时机：同一前提下的两种以上修法都在同一道验收关卡失败时。",
        "example": "这两种修法都卡在同一条校验上，先别再打补丁，怀疑一下我们共同的前提。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-principle-boundary-discipline": {
        "title": "边界纪律",
        "summary": "土豆工作法原则·边界纪律。适用时机：接入输入验证、错误处理或框架适配层时。",
        "example": "接入外部支付回调时，先划清在哪儿校验和解析，别让不可信数据进核心。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-principle-build-the-lever": {
        "title": "造杠杆工具",
        "summary": "土豆工作法原则·造杠杆工具。适用时机：任何非平凡工作：批量编辑、迁移、分析、检查、重复的验收。",
        "example": "手工核对三百个页面太慢了，先造个能批量检查的脚本当杠杆。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-principle-encode-lessons-in-structure": {
        "title": "把教训编码进结构",
        "summary": "土豆工作法原则·把教训编码进结构。适用时机：你发现自己第二次写同一条指令，或用户反复纠正同一类错误时。",
        "example": "这话你第二次问了：把教训做成工具或规则并验证，别只记在文档里。",
        "categoryId": "context",
        "origin": "poteto"
    },
    "td-principle-exhaust-the-design-space": {
        "title": "穷尽小设计空间",
        "summary": "土豆工作法原则·穷尽小设计空间。适用时机：面对仓库无先例的全新 UI 交互或关键架构选择时。",
        "example": "这个全新的拖拽交互没有先例，先把小而完整的设计空间列出来逐一比较。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-principle-experience-first": {
        "title": "体验优先",
        "summary": "土豆工作法原则·体验优先。适用时机：讨论产品、UX 或功能范围取舍时。",
        "example": "这个功能到底要不要做？先从用户完成任务的体验出发讨论取舍。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-principle-explain-the-number": {
        "title": "解释每个数字",
        "summary": "土豆工作法原则·解释每个数字。适用时机：测量之前，以及信任、报告或根据任何一个测得的数字行动之前。",
        "example": "你报的吞吐提升是怎么测的？拆开讲讲每个数字的来源、限制和可信度。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-principle-fix-root-causes": {
        "title": "修根因",
        "summary": "土豆工作法原则·修根因。适用时机：调试任何故障时。",
        "example": "数据库连接偶尔超时，别急着加重试，帮我找到真正的原因再修。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-principle-foundational-thinking": {
        "title": "地基思考",
        "summary": "土豆工作法原则·地基思考。适用时机：动手写逻辑前，选择核心类型、数据结构、脚手架顺序或分析并发共享时。",
        "example": "写同步逻辑前，先把核心数据类型、状态模型和共享方式想清楚。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-principle-guard-the-context-window": {
        "title": "守住上下文窗口",
        "summary": "土豆工作法原则·守住上下文窗口。适用时机：上下文膨胀时：大输出、长文件、重复读取、大规模铺开任务前。",
        "example": "接下来要读几十个大日志，先规划怎么筛选和分批，别让上下文被撑爆。",
        "categoryId": "context",
        "origin": "poteto"
    },
    "td-principle-laziness-protocol": {
        "title": "懒惰协议",
        "summary": "土豆工作法原则·懒惰协议。适用时机：重构、评估 diff 大小，或忍不住想加抽象层、包装器、通用配置时。",
        "example": "看看这次改动能不能删掉重复代码，不要新增抽象层、包装器或配置。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-principle-make-operations-idempotent": {
        "title": "让操作幂等",
        "summary": "土豆工作法原则·让操作幂等。适用时机：设计命令、生命周期步骤、迁移或处理循环，尤其会在崩溃、重启、重试中运行时。",
        "example": "设计数据迁移命令时要能在中途崩溃后安全重跑，不会重复写入。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-principle-migrate-callers-then-delete-legacy-apis": {
        "title": "迁完调用方就删旧接口",
        "summary": "土豆工作法原则·迁完调用方就删旧接口。适用时机：引入新的内部 API，而旧的调用方仍存在时。",
        "example": "新接口好了以后，把全部调用方迁过去，再删掉旧接口，别留兼容壳。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-principle-minimize-reader-load": {
        "title": "减少读者负担",
        "summary": "土豆工作法原则·减少读者负担。适用时机：审查或设计难以追踪的代码时。",
        "example": "这段状态机太难追了，帮我重写，让新同事少在脑里记几个特例。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-principle-model-the-domain": {
        "title": "给领域建模",
        "summary": "土豆工作法原则·给领域建模。适用时机：写有状态逻辑，或代码分支繁多、跨文件反复假定同一种形状时。",
        "example": "订单状态和支付状态散落各处，先给领域建模，再把状态流转放进类型。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-principle-never-block-on-the-human": {
        "title": "可逆问题别等人",
        "summary": "土豆工作法原则·别拿可逆问题卡住人。适用时机：犹豫要不要问「我可以先做 X 吗」，而 X 是本地、可逆且明显在需求范围内时。",
        "example": "这个本地重命名可逆也在需求里，不用等我批准，先做完再告诉我。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-principle-outcome-oriented-execution": {
        "title": "面向终态执行",
        "summary": "土豆工作法原则·面向终态执行。适用时机：有明确阶段边界的计划性重构或迁移中。",
        "example": "这次先迁移数据层再迁接口，计划已定，请一直做到全部切换完成。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-principle-prove-it-works": {
        "title": "证明它确实工作",
        "summary": "土豆工作法原则·证明它确实工作。适用时机：完成任务后、宣布完成之前。",
        "example": "先别宣布修好了，用真实用户路径跑一遍，把能证明它生效的证据给我看。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-principle-redesign-from-first-principles": {
        "title": "从第一性原理重设计",
        "summary": "土豆工作法原则·从第一性原理重设计。适用时机：要把新需求塞进已有设计，而每次硬塞都增加例外时。",
        "example": "每次加权限都要打补丁，说明设计不对；从第一性原理重新设计权限模型。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-principle-separate-before-serializing-shared-state": {
        "title": "先分离共享状态",
        "summary": "土豆工作法原则·先分离再串行化共享状态。适用时机：多个并发执行者可能写同一文件、分支、键或状态对象时。",
        "example": "多个任务会同时写配置，先按所有权拆开状态，再处理必须串行的部分。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-principle-sequence-verifiable-units": {
        "title": "切分可验证小单元",
        "summary": "土豆工作法原则·切分可验证的小单元。适用时机：多步骤清理、迁移、同类批量编辑，或组织提交与评审顺序时。",
        "example": "这次大清理先切成能单独验证的小步，按顺序做，每步都留下可检查的证据。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-principle-subtract-before-you-add": {
        "title": "先删再加",
        "summary": "土豆工作法原则·先删再加。适用时机：顺序安排新增、重构或重写工作时。",
        "example": "重写缓存层前先删掉废弃实现和重复逻辑，看看真正还需要新增什么。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-principle-test-behavior-not-implementation": {
        "title": "测行为不测实现",
        "summary": "土豆工作法原则·测行为，不测实现。适用时机：写、改或决定保留一个测试时。",
        "example": "这个测试绑定了内部私有方法，改成只验证用户可观察的行为。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-principle-type-system-discipline": {
        "title": "类型系统纪律",
        "summary": "土豆工作法原则·类型系统纪律。适用时机：设计类型、审查函数签名或用任何静态类型语言写代码时。",
        "example": "用判别联合重写这个加载状态，让加载中、失败、成功不可能同时存在。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-recall": {
        "title": "回忆做到哪了",
        "summary": "从当前可见聊天、工作区实际状态和共享记录重建最近工作上下文，给出紧凑的现状简报。用户说 /回忆一下做到哪了、捡起来继续、我们之前在弄什么时使用。",
        "example": "离开一阵子了，根据聊天和工作区现状，告诉我做到哪、接下来做什么。",
        "categoryId": "context",
        "origin": "poteto"
    },
    "td-reframe": {
        "title": "重新框定问题",
        "summary": "帮用户用更精确、成熟的领域词汇命名正在做的事，借用相邻领域已解决同类问题的概念，再用新词重写描述。用户说 /重新框定、这叫什么、帮我找更准确的术语时使用。",
        "example": "别再一直打补丁了，帮我们找更准确的领域术语，重新框定到底在解决什么。",
        "categoryId": "express",
        "origin": "poteto"
    },
    "td-sharpen": {
        "title": "把需求磨锋利",
        "summary": "把任务往深处想而不是把范围做大，然后重写提示词，让它更清楚、更可验证。用户说 /磨锋利、帮我把需求写清楚、这个 prompt 怎么写时使用。",
        "example": "把这需求磨锋利：给文档工具加多格式导出，不扩范围，说清目标和验收。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-show-me-your-work": {
        "title": "亮出决策轨迹",
        "summary": "给长任务、无人值守或多阶段工作留下可复核的决策轨迹：一行一决策记录内容、原因、证据、结果。用户说 /亮出过程、给我看决策记录，或离开后需回来审阅时使用。",
        "example": "这次迁移要跑很久，请每做一个决定就记下内容、原因、证据和结果。",
        "categoryId": "context",
        "origin": "poteto"
    },
    "td-statechart": {
        "title": "状态图与形式化检查",
        "summary": "用 TLC 检查 TLA+ 模型或用 Lean 4 审计证明，并画成 Mermaid 状态/引理/证明图。用户说 /状态图、/statechart、把模型检查结果画出来、这条证明卡在哪时使用。需要本机 Node 22.18+/23.6+；TLA+ 首次运行还需联网安装 TLC 与 Java，Lean 4 固定 v4.34.1。",
        "example": "把订单取消的并发流程建成 TLA+ 模型，用 TLC 检查是否可能同时退款两次。",
        "categoryId": "verify",
        "origin": "poteto"
    },
    "td-swarm": {
        "title": "并行分工调查",
        "summary": "并行派出多个独立工作单元，收齐结果、去重核验后汇成一份报告。用户说 /蜂群、并行查一下、同时铺开做时使用。",
        "example": "并行调查这五个可疑模块的启动性能，收齐后去重核验，给我一份汇总。",
        "categoryId": "workflow",
        "origin": "poteto"
    },
    "td-technical-writing": {
        "title": "技术写作",
        "summary": "分层技术写作规范：按读者任务组织文档、句子直接、步骤可执行、术语一致、全球读者可懂。写或审文档、README、RFC、PR 描述、提交信息时使用。",
        "example": "按技术写作规范检查这份 README，让新用户能按步骤跑起来，术语前后一致。",
        "categoryId": "express",
        "origin": "poteto"
    },
    "td-typescript-best-practices": {
        "title": "TS类型最佳实践",
        "summary": "编写、阅读或审查 TypeScript/TSX 时使用：用判别联合、品牌类型、边界解析、穷尽检查把非法状态挡在类型之外。用户说 /TS 最佳实践、帮我看看类型时使用。",
        "example": "审查这份 TS 接口，用 branded type 区分 userId 和 orderId，别让它们混用。",
        "categoryId": "code",
        "origin": "poteto"
    },
    "td-unslop": {
        "title": "去掉AI腔",
        "summary": "去掉套话开场、空洞排比、过度免责和重复总结，让文字像真人写的。",
        "example": "把这段发布说明去掉 AI 腔：删掉套话开场、排比和总结，直接说改动。",
        "categoryId": "express",
        "origin": "poteto"
    },
    "td-why": {
        "title": "追溯设计原因",
        "summary": "基于提交记录、PR 讨论、设计文档与事故复盘回答某个设计为什么是现在这样，引用作者原话并区分事实和推断。用户说 /为什么这样设计、当初为啥选它时使用。",
        "example": "订单服务为什么用事务发件箱而不用直接发事件？查提交和讨论，引用作者的话。",
        "categoryId": "express",
        "origin": "poteto"
    },
    "computer-use": {
        "title": "桌面电脑操作",
        "summary": "通过本机桌面自动化观察并操作应用窗口，支持截图、可访问性树、键鼠与剪贴板，用来操作没有 API 的图形界面。",
        "categoryId": "platform"
    },
    "dsh-badge": {
        "title": "DSH 归属徽章",
        "summary": "为文档、PR、MR 等产出添加官方 powered by dsh 归属徽章，也提供可复用的徽章素材与片段。",
        "categoryId": "platform"
    },
    "graphify": {
        "title": "代码库知识图谱",
        "summary": "把代码库、文档或媒体转成可查询的知识图谱，发现关键节点、社区与文件关系；已有 graphify-out 时优先读图作答。",
        "categoryId": "code"
    },
    "archify": {
        "title": "图表与架构图",
        "summary": "把系统架构、工作流、时序、数据流、生命周期或类关系画成可交互的单文件 HTML，支持明暗主题、动效和 SVG/图片导出。",
        "categoryId": "visual"
    },
    "bailian-cli": {
        "title": "百炼命令行中心",
        "summary": "阿里云百炼与 DashScope 的命令行入口，覆盖应用调用、向量、重排、模型目录、用量配额、工作空间、MCP 市场等。",
        "categoryId": "ai"
    },
    "bailian-docs-llm-wiki": {
        "title": "百炼知识库查询",
        "summary": "查询百炼官方技术文档：模型规格、上下文窗口、价格、限流配额、API 参数、应用开发与多模态能力。",
        "categoryId": "ai"
    },
    "bailian-finetune": {
        "title": "百炼模型精调",
        "summary": "围绕微调、蒸馏训练、数据集校验上传、检查点导出、部署和评测，提供跨阶段的命令与参数指引。",
        "categoryId": "ai"
    },
    "bailian-ft": {
        "title": "百炼训练与部署工作流",
        "summary": "覆盖数据集准备、训练与蒸馏、检查点导出、量化部署、评测以及按账单核对费用。",
        "categoryId": "ai"
    },
    "bailian-gen": {
        "title": "百炼生成与多模态",
        "summary": "通过百炼生成图片、视频、语音，也支持图片理解、视频理解、OCR，以及全模态翻译。",
        "categoryId": "ai"
    },
    "bailian-knowledge": {
        "title": "个人知识库接入",
        "summary": "把个人资料接入长期知识库，并在后续任务中检索、引用、更新或清理这些资料。",
        "categoryId": "ai"
    },
    "bailian-managed-agent": {
        "title": "百炼托管 Agent",
        "summary": "用声明式的 agents.yaml 管理托管 Agent、环境、技能、部署、会话、事件与记忆，把配置当基础设施维护。",
        "categoryId": "ai"
    },
    "bailian-memory": {
        "title": "个人长期记忆",
        "summary": "记住会影响后续回答的个人背景、偏好和决定，也支持查看、忘记、暂停与恢复记忆。",
        "categoryId": "ai"
    },
    "bailian-model-recommend": {
        "title": "模型选型推荐",
        "summary": "先理解你的 AI 使用场景，再对比模型能力、成本与限制，给出合适的选择建议。",
        "categoryId": "ai"
    },
    "bailian-opd": {
        "title": "纯 OPD 蒸馏",
        "summary": "严格按授权、校验、参数探测、预演、确认提交、验证终态的顺序执行纯模型 OPD 蒸馏。",
        "categoryId": "ai"
    },
    "bailian-protocol": {
        "title": "百炼公共执行协议",
        "summary": "百炼系列技能共享的确认、版本预检、安装鉴权与错误上报约定，通常由其他百炼技能自动加载。",
        "categoryId": "ai"
    },
    "bailian-sandbox": {
        "title": "百炼沙箱管理",
        "summary": "管理百炼沙箱实例和模板，查看可用镜像、连接实例、WebShell、browser-use 或 VNC 实时画面。",
        "categoryId": "ai"
    },
    "bailian-web-search": {
        "title": "百炼联网搜索",
        "summary": "通过 bl search web 做联网搜索；默认走模型模式，明确需要 MCP 页面列表时也可走对应路径。",
        "categoryId": "ai"
    },
    "diagnose-windows-sandbox-acl": {
        "title": "Windows 沙箱权限诊断",
        "summary": "检查 Windows 路径及其各级父目录的 ACL，定位意外的 DSH 沙箱拒绝，并在同一次运行中修复有证据的问题。",
        "categoryId": "platform"
    },
    "dsh-doc": {
        "title": "DSH 文档与开发顾问",
        "summary": "查阅 DeepSeek Harness 的特性、设置、插件、Agent 预设、Cordis API、工具与技能定义；也指导插件设计和调试。",
        "categoryId": "platform"
    },
    "dsh-upgrade-plugin": {
        "title": "插件升级兼容修复",
        "summary": "定位 DSH 升级后停止加载或行为异常的已安装插件，并按兼容性要求处理升级问题。",
        "categoryId": "platform"
    },
    "embedded-captions": {
        "title": "嵌入式字幕（兼容入口）",
        "summary": "已退役的字幕技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "faceless-explainer": {
        "title": "无脸解说视频（兼容入口）",
        "summary": "已退役技能的兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "figma": {
        "title": "从 Figma 到视频",
        "summary": "把 Figma 设计作为 HyperFrames 视频的素材、品牌规范或动态组件来源，用于还原设计和动效。",
        "categoryId": "video"
    },
    "general-video": {
        "title": "通用视频（兼容入口）",
        "summary": "已退役的通用视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "genui": {
        "title": "内联交互界面",
        "summary": "在对话里通过 dsh-ui 围栏渲染交互卡片、对比、步骤、图表或自由排版的小组件。",
        "categoryId": "visual"
    },
    "hyperframes": {
        "title": "HyperFrames 视频制作",
        "summary": "用 HTML、CSS 和动画制作视频：从分镜与素材，到预览检查、渲染和音频合成。",
        "categoryId": "video"
    },
    "hyperframes-animation": {
        "title": "HyperFrames 动画（兼容入口）",
        "summary": "已退役的动画技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "hyperframes-audio": {
        "title": "HyperFrames 音频（兼容入口）",
        "summary": "旧音频技能兼容入口，现统一转交给官方 media-use 技能。",
        "categoryId": "video"
    },
    "hyperframes-cli": {
        "title": "HyperFrames 命令行",
        "summary": "使用 HyperFrames CLI 搭建工程、检查帧、编辑时间线、预览、渲染、分享以及恢复项目历史。",
        "categoryId": "video"
    },
    "hyperframes-core": {
        "title": "HyperFrames 核心（兼容入口）",
        "summary": "已退役的核心技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "hyperframes-creative": {
        "title": "HyperFrames 创意（兼容入口）",
        "summary": "已退役的创意技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "hyperframes-keyframes": {
        "title": "HyperFrames 关键帧",
        "summary": "用关键帧驱动画面随时间变化，制作入场、强调、状态过渡与镜头节奏。",
        "categoryId": "video"
    },
    "hyperframes-registry": {
        "title": "HyperFrames 组件库",
        "summary": "查阅并复用约 450 个可直接编辑的现成组件：转场、叠层、字幕、动态文字、图表、地图、3D、镜头等。",
        "categoryId": "video"
    },
    "hyperframes-studio": {
        "title": "HyperFrames 工作室（兼容入口）",
        "summary": "旧工作室技能兼容入口，现统一转交给官方 hyperframes-cli 技能。",
        "categoryId": "video"
    },
    "jev-decision": {
        "title": "工具与产出评估",
        "summary": "对同一份任务状态批量提交独立问题，按选择或评分标准输出概率、分数与用量，只评估不执行动作。",
        "categoryId": "workflow"
    },
    "market-pro": {
        "title": "插件市场助手",
        "summary": "发现、比较并安全安装 DSH 插件、精选技能与 MCP 服务，也支持检查更新和批量升级。",
        "categoryId": "platform"
    },
    "media-use": {
        "title": "视频素材与媒体制作",
        "summary": "为 HyperFrames 或一般视频获取、生成或处理音乐、音效、图片、图标、标志、配音、数字人、视频、字幕、抠像、调色和混音。",
        "categoryId": "video"
    },
    "motion-graphics": {
        "title": "动态图形（兼容入口）",
        "summary": "已退役的动态图形技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "music-to-video": {
        "title": "音乐转视频（兼容入口）",
        "summary": "已退役的音乐视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "office": {
        "title": "Office 办公文档",
        "summary": "创建、读取、编辑并校验 Word、PowerPoint、Excel 和 PDF 文件，支持渲染、转换和表格重算。",
        "categoryId": "office"
    },
    "official-plugins": {
        "title": "DSH 官方插件顾问",
        "summary": "查询 DSH 官方插件与能力，例如飞书、企业微信、钉钉、腾讯会议、Notion、腾讯文档、Linear 等集成。",
        "categoryId": "platform"
    },
    "personalized-pages": {
        "title": "个性化页面与小工具",
        "summary": "规划可留存、可反复查看的页面或小工具，例如标签页、面板、实时会话数据视图。",
        "categoryId": "visual"
    },
    "pr-to-video": {
        "title": "PR 到视频（兼容入口）",
        "summary": "已退役的 PR 转视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "product-launch-video": {
        "title": "产品发布视频（兼容入口）",
        "summary": "已退役的产品发布视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "categoryId": "video"
    },
    "remotion-to-hyperframes": {
        "title": "从 Remotion 迁移",
        "summary": "把已有 Remotion、Motion Canvas、Lottie、Three.js、p5.js、canvas、Manim、After Effects 或 Blender 作品迁移为可编辑的 HyperFrames 工程。",
        "categoryId": "video"
    },
    "reverse-any-video": {
        "title": "视频逆向复刻",
        "summary": "把任何视频文件重建为可编辑的 HyperFrames 工程，并逐帧对照原片检查动态、排版与节奏。",
        "categoryId": "video"
    },
    "slideshow": {
        "title": "交互式幻灯片",
        "summary": "制作可在现场演示的网页幻灯片，支持步骤、片段揭示、分支热点、演讲者模式与演讲备注。",
        "categoryId": "video"
    },
    "style-sampling": {
        "title": "风格化系列视频",
        "summary": "学习一个已有视频的成熟风格，再围绕新主题制作同风格的整集视频。",
        "categoryId": "video"
    },
    "talking-head-recut": {
        "title": "口播重剪（兼容入口）",
        "summary": "旧口播剪辑技能的兼容入口，按当前目录描述转交给官方 HyperFrames 技能处理。",
        "categoryId": "video"
    },
    "ask-matt": {
        "title": "该用哪个技能",
        "summary": "Matt 工作流的入口路由器：先读对应技能原文，再按当前情境推荐主流程或旁路步骤。",
        "example": "我想把一个模糊需求落地，该从 grill-me、to-spec 还是 wayfinder 开始？",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "code-review": {
        "title": "代码审查：规范与规格",
        "summary": "从固定基线起沿双轴审查改动：一边核对仓库编码规范，一边核对是否忠实实现原始需求，由并行子代理分别给出报告。",
        "example": "审查从 main 到当前分支的改动，分别看编码规范和是否符合原始规格。",
        "categoryId": "verify",
        "origin": "matt"
    },
    "codebase-design": {
        "title": "深模块设计",
        "summary": "用深模块、接缝、接口深度、杠杆与局部性等共享词汇设计模块，让更多行为藏在更小接口之后，更可测试也更易被代理理解。",
        "example": "这个模块接口太浅，帮我找值得加深的接缝并比较两种设计。",
        "categoryId": "code",
        "origin": "matt"
    },
    "diagnosing-bugs": {
        "title": "难 Bug 诊断循环",
        "summary": "面向难 bug 和性能回退的分阶段诊断：先建立能变红的反馈环，再最小化、提假设、加观测、修复并补回归测试。",
        "example": "这个偶发卡顿很难复现，按诊断循环先建立一个能稳定失败的反馈环。",
        "categoryId": "verify",
        "origin": "matt"
    },
    "domain-modeling": {
        "title": "领域建模与术语表",
        "summary": "持续打磨项目领域模型：用术语表挑战用词，用边界场景压力测试，并把关键决定写进 GLOSSARY.md 与 ADR。",
        "example": "把结算模块里含义不清的术语理清，更新术语表和关键决策记录。",
        "categoryId": "code",
        "origin": "matt"
    },
    "grill-with-docs": {
        "title": "边追问边沉淀文档",
        "summary": "高强度的计划或设计访谈，同时构建领域模型，在追问过程中更新术语表与 ADR。",
        "example": "对我的同步方案做一轮深度追问，并把关键术语和取舍写进文档。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "implement": {
        "title": "按规格或工单实现",
        "summary": "基于规格或工单落地代码：先取工单确认标题，行为变更前调用 tdd，完成后提交并调用 code-review 复查。",
        "example": "按这份规格和拆分好的工单开始实现，每个行为先走 TDD。",
        "categoryId": "code",
        "origin": "matt"
    },
    "implement-spec": {
        "title": "整份规格并行实现",
        "summary": "把整份规格的工单当作任务图，在独立 worktree 中并行派发就绪前沿的实现子代理，汇入集成分支并以 code-review 收尾。",
        "example": "这份规格已拆成带依赖的工单，按任务图并行实现并汇入集成分支。",
        "categoryId": "code",
        "origin": "matt"
    },
    "improve-codebase-architecture": {
        "title": "代码库架构体检",
        "summary": "扫描代码库里的模块深化机会，生成可视化 HTML 报告，再逐项追问并挑选值得做的改造。",
        "example": "体检这个仓库，找出最值得做的模块深化改造并做成 HTML 报告。",
        "categoryId": "code",
        "origin": "matt"
    },
    "pr": {
        "title": "撰写 PR 说明",
        "summary": "按固定形状写 PR 正文：用最小可视化讲清摘要，给出前后证据，并标注合并风险、单向或双向门与影响范围。",
        "example": "根据当前分支的提交和测试结果，写一份带证据和风险判断的 PR 说明。",
        "categoryId": "express",
        "origin": "matt"
    },
    "prototype": {
        "title": "一次性原型验证",
        "summary": "用可丢弃的原型回答设计问题：状态或逻辑用单个可分享 HTML，界面可做几个差异明显、可切换的变体。",
        "example": "先做一个一次性原型验证这个状态机的手感，再决定怎么实现。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "research": {
        "title": "一手资料调研",
        "summary": "派后台代理对照高可信一手资料（官方文档、源码、规范）调查问题，把带引用的发现写成 Markdown 文件留在仓库。",
        "example": "调研这个 API 的官方限制和源码行为，把带出处的结论保存成笔记。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "retro": {
        "title": "编码会话复盘",
        "summary": "回看一次编码会话，按严重度提出代理环境的改进：导航线索、自动检查、编码规范、引导文件、工具经济与信息获取。",
        "example": "复盘这次调试会话，指出最该补的自动检查和代理环境改进。",
        "categoryId": "context",
        "origin": "matt"
    },
    "setup-matt-pocock-skills": {
        "title": "初始化 Matt 技能工作流",
        "summary": "每个仓库运行一次：配置问题跟踪器、分诊标签词汇与领域文档布局，生成其他工程技能需要的代理文档。",
        "example": "把这个仓库配置成适合 Matt Pocock 工程技能的工作区，先问我用哪个问题跟踪器。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "tdd": {
        "title": "测试驱动开发（红绿循环）",
        "summary": "红→绿参考与规则：什么是好测试、接缝放在哪、常见反模式与循环纪律，以垂直切片在公共接口上逐条交付。",
        "example": "用 TDD 给结算功能定好几个接缝，从第一条红绿切片开始。",
        "categoryId": "verify",
        "origin": "matt"
    },
    "to-spec": {
        "title": "把当前对话整理成规格",
        "summary": "不做额外访谈，直接把当前对话综合成规格并发布到项目问题跟踪器。",
        "example": "把刚才讨论的方案整理成规格，发布到项目跟踪器。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "to-tickets": {
        "title": "把计划拆成工单",
        "summary": "把计划、规格或当前对话拆成一组带阻塞关系的示踪子弹工单，可写成文本文件，也可在真实跟踪器里建原生阻塞链接。",
        "example": "把这份规格拆成能独立验证的工单，并标明阻塞关系。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "triage": {
        "title": "问题与 PR 分诊",
        "summary": "按分诊角色状态机推进议题和外部 PR：分类、验证、必要时追问，再路由到下一步。",
        "example": "分诊这批新 issue 和外部 PR，先分类并核对是否可复现。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "wayfinder": {
        "title": "大型任务路线图",
        "summary": "把超过单个代理会话容量的大块工作规划成问题跟踪器上的共享决策地图，逐个解决决策工单直到路径清晰。",
        "example": "这次平台迁移超出一次会话能装下的范围，帮我画一张决策地图并逐项攻克。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "wizard": {
        "title": "交互式 Bash 向导",
        "summary": "生成交互式 bash 向导，带人完成只有本人能做的步骤：开通基础设施、设置凭据或 CI 密钥、操作第三方控制台或执行一次性迁移切换。",
        "example": "写一个向导带我完成新项目的云凭据和 CI 密钥配置。",
        "categoryId": "code",
        "origin": "matt"
    },
    "grill-me": {
        "title": "追问式需求澄清",
        "summary": "对计划或设计做不留盲点的高强度访谈，直到设计树的每个分支都被解决。",
        "example": "别急着写代码，先对这个同步方案做一轮毫不留情的追问。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "grilling": {
        "title": "连续追问原语",
        "summary": "可复用的深度访谈原语：围绕计划、决策或想法连续追问，直到所有分支都明确，是 grill-me 与 grill-with-docs 的底层能力。",
        "example": "用连续追问帮我把这个决定的每个分支都定清楚。",
        "categoryId": "workflow",
        "origin": "matt"
    },
    "handoff": {
        "title": "会话交接文档",
        "summary": "把当前对话压缩成一份交接文档，写明时间、已验证状态和下一步建议技能，让另一个代理能立即接手。",
        "example": "把当前进度整理成交接文档，我要换一个代理继续做。",
        "categoryId": "context",
        "origin": "matt"
    },
    "teach": {
        "title": "多轮工作区教学",
        "summary": "把教与学变成一个持续工作区：围绕学习使命组织资源、学习记录与单课 HTML，用检索练习和间隔复习在多轮会话中真正掌握新技能或概念。",
        "example": "我想用几轮时间学会事件溯源，帮我建一个教学计划和学习记录。",
        "categoryId": "express",
        "origin": "matt"
    },
    "to-questionnaire": {
        "title": "把决策变成问卷",
        "summary": "当你无法独自回答一个决策时，把它变成给知情者填写的 Markdown 问卷；先追问发送对象与所需回报，再组织问题。",
        "example": "把这个需要负责人拍板的权限方案变成一份可以异步填写的问卷。",
        "categoryId": "context",
        "origin": "matt"
    },
    "wait-what": {
        "title": "没听懂，换个说法",
        "summary": "当上一条消息没听懂时，用 ASD-STE100 简化技术英语和项目术语表重新讲清楚，并补上缺少的上下文。",
        "example": "等等，我完全没跟上，用 GLOSSARY 里的说法重新讲一遍。",
        "categoryId": "express",
        "origin": "matt"
    },
    "writing-for-agents": {
        "title": "写给代理看的文档",
        "summary": "写和维护面向代理的文档：技能、AGENTS.md/CLAUDE.md，以及任何代理通过指针才能到达的文档。",
        "example": "按代理可执行的写法重写这个技能和 AGENTS.md。",
        "categoryId": "express",
        "origin": "matt"
    }
};
