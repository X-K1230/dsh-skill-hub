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
        "description": "尚未归类的技能，可在管理页为它们指定更合适的场景。",
        "icon": "box"
    }
];
export const SEED_META = {
    "td-architect": {
        "title": "架构先行",
        "summary": "写代码前先画出类型、函数签名、数据流和模块结构，确认形状正确后再实现",
        "scenario": "/td-architect\n例：先帮我设计订单退款的类型和状态流，确认结构正确后再写代码。",
        "categoryId": "workflow"
    },
    "td-arena": {
        "title": "多方案竞技",
        "summary": "让多个独立候选方案解决同一个非平凡问题，再选一个为基线，移植落选者最强的部分",
        "scenario": "/td-arena\n例：针对缓存失效方案，给我三个独立实现，再比较选出最好的。",
        "categoryId": "workflow"
    },
    "td-automate-me": {
        "title": "定制我的工作模式",
        "summary": "把你反复表现出的工作偏好，沉淀成可长期使用的专属模式。",
        "scenario": "/td-automate-me\n例：把我每次先看证据再改代码的偏好，沉淀成一个专属工作模式。",
        "categoryId": "context"
    },
    "td-benchmark-checklist": {
        "title": "性能数字验收",
        "summary": "报告或依赖任何性能测量之前，先审查限制因素、配置、调参、错误、可重复性与相关性，确认测到的确实是工作量变化",
        "scenario": "/td-benchmark-checklist\n例：这个接口提速了三倍，帮我审查测量是否可靠、有没有混入缓存影响。",
        "categoryId": "verify"
    },
    "td-blast-radius": {
        "title": "变更影响面审查",
        "summary": "改动提交前找出 diff 之外还可能坏在哪里，并用真实运行证明那个「应该没事」的关键假设",
        "scenario": "/td-blast-radius\n例：我只改了两行权限判断，帮我查 diff 之外还可能影响哪些入口。",
        "categoryId": "verify"
    },
    "td-bro": {
        "title": "说人话",
        "summary": "把上一条消息翻译成没有行话的大白话。",
        "scenario": "/td-bro\n例：刚才那段关于事件循环的解释太绕了，用大白话再讲一遍。",
        "categoryId": "express"
    },
    "td-correct": {
        "title": "纠错变护栏",
        "summary": "把代理在仓库里反复犯的错变成不可能再犯的结构性约束。用户每次纠正后都可使用；也用于 /纠错。优先架构，其次类型、能指出修法的 lint、测试，文档最后。",
        "scenario": "/td-correct\n例：我又把金额转成浮点数了，请加一道约束，让这类错误别再发生。",
        "categoryId": "context"
    },
    "td-create-formal-verification": {
        "title": "建形式化验证",
        "summary": "为 bug 代价最高、测试最难覆盖的关键承诺生成形式化验证技能：选合适工具、证明或检查一条属性、用反例证实检查能失败",
        "scenario": "/td-create-formal-verification\n例：为支付回调的幂等性建一套形式化验证，找出能重复入账的反例。",
        "categoryId": "verify"
    },
    "td-create-verification": {
        "title": "建项目验收技能",
        "summary": "为一个项目生成按真实用户路径启动、操作并留证的项目级验收技能",
        "scenario": "/td-create-verification\n例：给这个待办应用建一份按真实用户路径操作的验收技能，并附上证据。",
        "categoryId": "verify"
    },
    "td-figure-it-out": {
        "title": "自主探索交付",
        "summary": "没有现成套路时，为大迁移、多阶段改动或需要人离开后仍可审计的工作设计可验证剧本，并按假设循环推进",
        "scenario": "/td-figure-it-out\n例：整个项目从 Jest 迁到 Vitest，没有现成脚本；交给你探索并逐步验证。",
        "categoryId": "workflow"
    },
    "td-how": {
        "title": "讲讲怎么运行",
        "summary": "讲清某个子系统、功能或代码路径实际如何运行，以及新代码该放哪一层、归谁所有",
        "scenario": "/td-how\n例：登录请求从点击按钮到写进会话是怎么跑的？新加审计逻辑该放哪一层？",
        "categoryId": "express"
    },
    "td-in-your-own-words": {
        "title": "复述确认需求",
        "summary": "用自己的话复述你认为用户的目标与要解决的问题，确认理解是否一致",
        "scenario": "/td-in-your-own-words\n例：先别动手，用你自己的话说说，我到底要解决什么问题、有哪些约束。",
        "categoryId": "workflow"
    },
    "td-interrogate": {
        "title": "对抗式审查",
        "summary": "对抗式审查设计或改动：多个独立视角努力找漏洞，只有能复现或证实的发现才保留",
        "scenario": "/td-interrogate\n例：提交前帮我对抗审查这个并发改动，从多个视角找能复现的竞态和漏洞。",
        "categoryId": "workflow"
    },
    "td-ketchup": {
        "title": "补课式进度汇报",
        "summary": "用户离开后回来时，用大白话和小型可视化说明这段时间发生了什么变化，并逐项列出等他决定的事，每项从回复本身就能看懂要决定什么",
        "scenario": "/td-ketchup\n例：我刚回来，用大白话讲讲你改了哪些地方，还有哪些决定等我拍板。",
        "categoryId": "context"
    },
    "td-ketchup-video": {
        "title": "视频进度汇报",
        "summary": "像 /补课 一样汇报进展，但用带字幕的短视频幻灯片展示发生了什么，等待决定的事项以文字置于视频下方",
        "scenario": "/td-ketchup-video\n例：把这半小时的修复进展做成带字幕的短视频，等我决定的事项列在下面。",
        "categoryId": "context"
    },
    "td-maintain-formal-verification": {
        "title": "维护形式化验证",
        "summary": "代码改动未重跑验证时，把它重新校准到当前代码：读覆盖范围变化、更新模型或证明并重跑，区分验证漂移与真实代码 bug",
        "scenario": "/td-maintain-formal-verification\n例：支付并发逻辑改过了，请检查形式化验证是否仍覆盖新代码并更新重跑。",
        "categoryId": "verify"
    },
    "td-maintain-verification": {
        "title": "维护验收技能",
        "summary": "定期校准项目的验收技能与功能地图：源码核对每个功能，协调者亲自实跑所有功能，只提交有证据的修正",
        "scenario": "/td-maintain-verification\n例：功能地图过时了：请核对源码、亲自实跑每个功能，并更新验收技能。",
        "categoryId": "verify"
    },
    "td-mode": {
        "title": "深度工作法",
        "summary": "先想清楚再动手，少写更稳的代码，用证据验收，并且说人话。",
        "scenario": "/td-mode\n例：按土豆姐的方法深度重构：先想清楚，少写代码，用真实运行证明有效。",
        "categoryId": "workflow"
    },
    "td-no-comments": {
        "title": "清理废话注释",
        "summary": "清理注释噪音：删除复述代码的注释与过时说明，只保留读者无法从代码推断的「为什么」、隐藏约束或坑，并尝试把能用结构表达的约束变成代码/测试",
        "scenario": "/td-no-comments\n例：清理这个模块的注释：只留真正有用的为什么，其余都删掉。",
        "categoryId": "code"
    },
    "td-no-prose": {
        "title": "清理啰嗦说明",
        "summary": "审计面向代理的非结构化说明文字，把可执行规则尽量迁到代码、类型、lint、测试，再通过消融验证砍掉真正无用的段落",
        "scenario": "/td-no-prose\n例：检查这份给代理看的说明，能改成类型和测试约束的规则就别写成散文。",
        "categoryId": "context"
    },
    "td-principle-attack-the-premise": {
        "title": "质疑共同前提",
        "summary": "土豆工作法原则·质疑共同前提。",
        "scenario": "/td-principle-attack-the-premise\n例：这两种修法都卡在同一条校验上，先别再打补丁，怀疑一下我们共同的前提。",
        "categoryId": "workflow"
    },
    "td-principle-boundary-discipline": {
        "title": "边界纪律",
        "summary": "土豆工作法原则·边界纪律。",
        "scenario": "/td-principle-boundary-discipline\n例：接入外部支付回调时，先划清在哪儿校验和解析，别让不可信数据进核心。",
        "categoryId": "code"
    },
    "td-principle-build-the-lever": {
        "title": "造杠杆工具",
        "summary": "土豆工作法原则·造杠杆工具。",
        "scenario": "/td-principle-build-the-lever\n例：手工核对三百个页面太慢了，先造个能批量检查的脚本当杠杆。",
        "categoryId": "workflow"
    },
    "td-principle-encode-lessons-in-structure": {
        "title": "把教训编码进结构",
        "summary": "土豆工作法原则·把教训编码进结构。",
        "scenario": "/td-principle-encode-lessons-in-structure\n例：这话你第二次问了：把教训做成工具或规则并验证，别只记在文档里。",
        "categoryId": "context"
    },
    "td-principle-exhaust-the-design-space": {
        "title": "穷尽小设计空间",
        "summary": "土豆工作法原则·穷尽小设计空间。",
        "scenario": "/td-principle-exhaust-the-design-space\n例：这个全新的拖拽交互没有先例，先把小而完整的设计空间列出来逐一比较。",
        "categoryId": "workflow"
    },
    "td-principle-experience-first": {
        "title": "体验优先",
        "summary": "土豆工作法原则·体验优先。",
        "scenario": "/td-principle-experience-first\n例：这个功能到底要不要做？先从用户完成任务的体验出发讨论取舍。",
        "categoryId": "workflow"
    },
    "td-principle-explain-the-number": {
        "title": "解释每个数字",
        "summary": "土豆工作法原则·解释每个数字。",
        "scenario": "/td-principle-explain-the-number\n例：你报的吞吐提升是怎么测的？拆开讲讲每个数字的来源、限制和可信度。",
        "categoryId": "verify"
    },
    "td-principle-fix-root-causes": {
        "title": "修根因",
        "summary": "土豆工作法原则·修根因。",
        "scenario": "/td-principle-fix-root-causes\n例：数据库连接偶尔超时，别急着加重试，帮我找到真正的原因再修。",
        "categoryId": "verify"
    },
    "td-principle-foundational-thinking": {
        "title": "地基思考",
        "summary": "土豆工作法原则·地基思考。",
        "scenario": "/td-principle-foundational-thinking\n例：写同步逻辑前，先把核心数据类型、状态模型和共享方式想清楚。",
        "categoryId": "workflow"
    },
    "td-principle-guard-the-context-window": {
        "title": "守住上下文窗口",
        "summary": "土豆工作法原则·守住上下文窗口。",
        "scenario": "/td-principle-guard-the-context-window\n例：接下来要读几十个大日志，先规划怎么筛选和分批，别让上下文被撑爆。",
        "categoryId": "context"
    },
    "td-principle-laziness-protocol": {
        "title": "懒惰协议",
        "summary": "土豆工作法原则·懒惰协议。",
        "scenario": "/td-principle-laziness-protocol\n例：看看这次改动能不能删掉重复代码，不要新增抽象层、包装器或配置。",
        "categoryId": "code"
    },
    "td-principle-make-operations-idempotent": {
        "title": "让操作幂等",
        "summary": "土豆工作法原则·让操作幂等。",
        "scenario": "/td-principle-make-operations-idempotent\n例：设计数据迁移命令时要能在中途崩溃后安全重跑，不会重复写入。",
        "categoryId": "code"
    },
    "td-principle-migrate-callers-then-delete-legacy-apis": {
        "title": "迁完调用方就删旧接口",
        "summary": "土豆工作法原则·迁完调用方就删旧接口。",
        "scenario": "/td-principle-migrate-callers-then-delete-legacy-apis\n例：新接口好了以后，把全部调用方迁过去，再删掉旧接口，别留兼容壳。",
        "categoryId": "code"
    },
    "td-principle-minimize-reader-load": {
        "title": "减少读者负担",
        "summary": "土豆工作法原则·减少读者负担。",
        "scenario": "/td-principle-minimize-reader-load\n例：这段状态机太难追了，帮我重写，让新同事少在脑里记几个特例。",
        "categoryId": "code"
    },
    "td-principle-model-the-domain": {
        "title": "给领域建模",
        "summary": "土豆工作法原则·给领域建模。",
        "scenario": "/td-principle-model-the-domain\n例：订单状态和支付状态散落各处，先给领域建模，再把状态流转放进类型。",
        "categoryId": "code"
    },
    "td-principle-never-block-on-the-human": {
        "title": "可逆问题别等人",
        "summary": "土豆工作法原则·别拿可逆问题卡住人。",
        "scenario": "/td-principle-never-block-on-the-human\n例：这个本地重命名可逆也在需求里，不用等我批准，先做完再告诉我。",
        "categoryId": "workflow"
    },
    "td-principle-outcome-oriented-execution": {
        "title": "面向终态执行",
        "summary": "土豆工作法原则·面向终态执行。",
        "scenario": "/td-principle-outcome-oriented-execution\n例：这次先迁移数据层再迁接口，计划已定，请一直做到全部切换完成。",
        "categoryId": "workflow"
    },
    "td-principle-prove-it-works": {
        "title": "证明它确实工作",
        "summary": "土豆工作法原则·证明它确实工作。",
        "scenario": "/td-principle-prove-it-works\n例：先别宣布修好了，用真实用户路径跑一遍，把能证明它生效的证据给我看。",
        "categoryId": "verify"
    },
    "td-principle-redesign-from-first-principles": {
        "title": "从第一性原理重设计",
        "summary": "土豆工作法原则·从第一性原理重设计。",
        "scenario": "/td-principle-redesign-from-first-principles\n例：每次加权限都要打补丁，说明设计不对；从第一性原理重新设计权限模型。",
        "categoryId": "workflow"
    },
    "td-principle-separate-before-serializing-shared-state": {
        "title": "先分离共享状态",
        "summary": "土豆工作法原则·先分离再串行化共享状态。",
        "scenario": "/td-principle-separate-before-serializing-shared-state\n例：多个任务会同时写配置，先按所有权拆开状态，再处理必须串行的部分。",
        "categoryId": "code"
    },
    "td-principle-sequence-verifiable-units": {
        "title": "切分可验证小单元",
        "summary": "土豆工作法原则·切分可验证的小单元。",
        "scenario": "/td-principle-sequence-verifiable-units\n例：这次大清理先切成能单独验证的小步，按顺序做，每步都留下可检查的证据。",
        "categoryId": "workflow"
    },
    "td-principle-subtract-before-you-add": {
        "title": "先删再加",
        "summary": "土豆工作法原则·先删再加。",
        "scenario": "/td-principle-subtract-before-you-add\n例：重写缓存层前先删掉废弃实现和重复逻辑，看看真正还需要新增什么。",
        "categoryId": "code"
    },
    "td-principle-test-behavior-not-implementation": {
        "title": "测行为不测实现",
        "summary": "土豆工作法原则·测行为，不测实现。",
        "scenario": "/td-principle-test-behavior-not-implementation\n例：这个测试绑定了内部私有方法，改成只验证用户可观察的行为。",
        "categoryId": "verify"
    },
    "td-principle-type-system-discipline": {
        "title": "类型系统纪律",
        "summary": "土豆工作法原则·类型系统纪律。",
        "scenario": "/td-principle-type-system-discipline\n例：用判别联合重写这个加载状态，让加载中、失败、成功不可能同时存在。",
        "categoryId": "code"
    },
    "td-recall": {
        "title": "回忆做到哪了",
        "summary": "从当前可见聊天、工作区实际状态和共享记录重建最近工作上下文，给出紧凑的现状简报",
        "scenario": "/td-recall\n例：离开一阵子了，根据聊天和工作区现状，告诉我做到哪、接下来做什么。",
        "categoryId": "context"
    },
    "td-reflect": {
        "title": "复盘沉淀",
        "summary": "从这次对话里提炼可复用的经验，并真正落到技能或规则上，而不只是写感想。",
        "scenario": "/td-reflect\n例：把这次排查的教训复盘一下，有价值的就落到现有技能或规则文件里。",
        "categoryId": "context"
    },
    "td-reframe": {
        "title": "重新框定问题",
        "summary": "帮用户用更精确、成熟的领域词汇命名正在做的事，借用相邻领域已解决同类问题的概念，再用新词重写描述",
        "scenario": "/td-reframe\n例：别再一直打补丁了，帮我们找更准确的领域术语，重新框定到底在解决什么。",
        "categoryId": "express"
    },
    "td-sharpen": {
        "title": "把需求磨锋利",
        "summary": "把任务往深处想而不是把范围做大，然后重写提示词，让它更清楚、更可验证",
        "scenario": "/td-sharpen\n例：把这需求磨锋利：给文档工具加多格式导出，不扩范围，说清目标和验收。",
        "categoryId": "workflow"
    },
    "td-show-me-your-work": {
        "title": "亮出决策轨迹",
        "summary": "给长任务、无人值守或多阶段工作留下可复核的决策轨迹：一行一决策记录内容、原因、证据、结果",
        "scenario": "/td-show-me-your-work\n例：这次迁移要跑很久，请每做一个决定就记下内容、原因、证据和结果。",
        "categoryId": "context"
    },
    "td-statechart": {
        "title": "状态图与形式化检查",
        "summary": "用 TLC 检查 TLA+ 模型或用 Lean 4 审计证明，并画成 Mermaid 状态/引理/证明图",
        "scenario": "/td-statechart\n例：把订单取消的并发流程建成 TLA+ 模型，用 TLC 检查是否可能同时退款两次。",
        "categoryId": "verify"
    },
    "td-swarm": {
        "title": "并行分工调查",
        "summary": "并行派出多个独立工作单元，收齐结果、去重核验后汇成一份报告",
        "scenario": "/td-swarm\n例：并行调查这五个可疑模块的启动性能，收齐后去重核验，给我一份汇总。",
        "categoryId": "workflow"
    },
    "td-tdd": {
        "title": "测试驱动开发",
        "summary": "只当用户明确要 TDD/失败测试/回归测试，或 bug 有显然便宜的本地测试点时使用：先写能复现的失败测试，再最小修复并验证。",
        "scenario": "/td-tdd\n例：支付金额四舍五入的 bug 先写一个能稳定复现的失败测试，再最小修复。",
        "categoryId": "verify"
    },
    "td-teach": {
        "title": "带我学会",
        "summary": "把一项改动、系统或概念讲到对方真正理解：先弄清它是什么、怎么运行、为何如此，再按对方节奏层层展开",
        "scenario": "/td-teach\n例：带我理解这个权限缓存改动：它原来怎么跑、为什么改、现在怎么保证有效。",
        "categoryId": "express"
    },
    "td-technical-writing": {
        "title": "技术写作",
        "summary": "分层技术写作规范：按读者任务组织文档、句子直接、步骤可执行、术语一致、全球读者可懂。写或审文档、README、RFC、PR 描述、提交信息时使用。",
        "scenario": "/td-technical-writing\n例：按技术写作规范检查这份 README，让新用户能按步骤跑起来，术语前后一致。",
        "categoryId": "express"
    },
    "td-typescript-best-practices": {
        "title": "TS类型最佳实践",
        "summary": "编写、阅读或审查 TypeScript/TSX 时使用：用判别联合、品牌类型、边界解析、穷尽检查把非法状态挡在类型之外",
        "scenario": "/td-typescript-best-practices\n例：审查这份 TS 接口，用 branded type 区分 userId 和 orderId，别让它们混用。",
        "categoryId": "code"
    },
    "td-unslop": {
        "title": "去掉AI腔",
        "summary": "去掉套话开场、空洞排比、过度免责和重复总结，让文字像真人写的。",
        "scenario": "/td-unslop\n例：把这段发布说明去掉 AI 腔：删掉套话开场、排比和总结，直接说改动。",
        "categoryId": "express"
    },
    "td-why": {
        "title": "追溯设计原因",
        "summary": "基于提交记录、PR 讨论、设计文档与事故复盘回答某个设计为什么是现在这样，引用作者原话并区分事实和推断",
        "scenario": "/td-why\n例：订单服务为什么用事务发件箱而不用直接发事件？查提交和讨论，引用作者的话。",
        "categoryId": "express"
    },
    "archify": {
        "title": "图表与架构图",
        "summary": "把系统架构、工作流、时序、数据流、生命周期或类关系画成可交互的单文件 HTML，支持明暗主题、动效和 SVG/图片导出。",
        "scenario": "需要画出经代码证据核对的架构图，或希望把复杂流程变成可探索的可视化时。",
        "categoryId": "visual"
    },
    "bailian-cli": {
        "title": "百炼命令行中心",
        "summary": "阿里云百炼与 DashScope 的命令行入口，覆盖应用调用、向量、重排、模型目录、用量配额、工作空间、MCP 市场等。",
        "scenario": "准备使用 bl 命令或管理百炼云端资源时。",
        "categoryId": "ai"
    },
    "bailian-docs-llm-wiki": {
        "title": "百炼知识库查询",
        "summary": "查询百炼官方技术文档：模型规格、上下文窗口、价格、限流配额、API 参数、应用开发与多模态能力。",
        "scenario": "需要权威的百炼模型参数、报错解释、限流或计费规则时。",
        "categoryId": "ai"
    },
    "bailian-finetune": {
        "title": "百炼模型精调",
        "summary": "围绕微调、蒸馏训练、数据集校验上传、检查点导出、部署和评测，提供跨阶段的命令与参数指引。",
        "scenario": "想训练或精调百炼模型，支持 SFT、LoRA、DPO、CPT、RL、OPD 等路线时。",
        "categoryId": "ai"
    },
    "bailian-ft": {
        "title": "百炼训练与部署工作流",
        "summary": "覆盖数据集准备、训练与蒸馏、检查点导出、量化部署、评测以及按账单核对费用。",
        "scenario": "要按阶段完成训练、部署、评测或核算训练费用时。",
        "categoryId": "ai"
    },
    "bailian-gen": {
        "title": "百炼生成与多模态",
        "summary": "通过百炼生成图片、视频、语音，也支持图片理解、视频理解、OCR，以及全模态翻译。",
        "scenario": "想文生图、生成视频或配音，或需要识别图片、视频内容时。",
        "categoryId": "ai"
    },
    "bailian-knowledge": {
        "title": "个人知识库接入",
        "summary": "把个人资料接入长期知识库，并在后续任务中检索、引用、更新或清理这些资料。",
        "scenario": "需要参考你过去保存的方案、客户资料或学习材料来完成任务时。",
        "categoryId": "ai"
    },
    "bailian-managed-agent": {
        "title": "百炼托管 Agent",
        "summary": "用声明式的 agents.yaml 管理托管 Agent、环境、技能、部署、会话、事件与记忆，把配置当基础设施维护。",
        "scenario": "要创建、更新、调试托管 Agent，或管理其部署、会话和记忆时。",
        "categoryId": "ai"
    },
    "bailian-memory": {
        "title": "个人长期记忆",
        "summary": "记住会影响后续回答的个人背景、偏好和决定，也支持查看、忘记、暂停与恢复记忆。",
        "scenario": "希望助手记得你的长期习惯，或过去的背景会影响当前答案时。",
        "categoryId": "ai"
    },
    "bailian-model-recommend": {
        "title": "模型选型推荐",
        "summary": "先理解你的 AI 使用场景，再对比模型能力、成本与限制，给出合适的选择建议。",
        "scenario": "面对多个模型不知道选哪个，或要规划一个 AI 功能该用什么模型时。",
        "categoryId": "ai"
    },
    "bailian-opd": {
        "title": "纯 OPD 蒸馏",
        "summary": "严格按授权、校验、参数探测、预演、确认提交、验证终态的顺序执行纯模型 OPD 蒸馏。",
        "scenario": "明确要在线蒸馏一个学生模型，且只需要 OPD 路线时。",
        "categoryId": "ai"
    },
    "bailian-protocol": {
        "title": "百炼公共执行协议",
        "summary": "百炼系列技能共享的确认、版本预检、安装鉴权与错误上报约定，通常由其他百炼技能自动加载。",
        "scenario": "一般无需直接调用；首次安装或排查 bl 鉴权、命令报错时可以参考。",
        "categoryId": "ai"
    },
    "bailian-sandbox": {
        "title": "百炼沙箱管理",
        "summary": "管理百炼沙箱实例和模板，查看可用镜像、连接实例、WebShell、browser-use 或 VNC 实时画面。",
        "scenario": "要创建、连接、暂停或释放百炼沙箱，或管理沙箱模板时。",
        "categoryId": "ai"
    },
    "bailian-web-search": {
        "title": "百炼联网搜索",
        "summary": "通过 bl search web 做联网搜索；默认走模型模式，明确需要 MCP 页面列表时也可走对应路径。",
        "scenario": "任务需要实时资讯或联网查证，并希望统一走百炼搜索入口时。",
        "categoryId": "ai"
    },
    "diagnose-windows-sandbox-acl": {
        "title": "Windows 沙箱权限诊断",
        "summary": "检查 Windows 路径及其各级父目录的 ACL，定位意外的 DSH 沙箱拒绝，并在同一次运行中修复有证据的问题。",
        "scenario": "Windows 上出现非预期的工作区写入、列目录或读取拒绝时。",
        "categoryId": "platform"
    },
    "dsh-doc": {
        "title": "DSH 文档与开发顾问",
        "summary": "查阅 DeepSeek Harness 的特性、设置、插件、Agent 预设、Cordis API、工具与技能定义；也指导插件设计和调试。",
        "scenario": "开发或排查 DSH 插件、了解某个设置或能力是否支持时。",
        "categoryId": "platform"
    },
    "dsh-upgrade-plugin": {
        "title": "插件升级兼容修复",
        "summary": "定位 DSH 升级后停止加载或行为异常的已安装插件，并按兼容性要求处理升级问题。",
        "scenario": "DSH 升级后某个插件无法加载、失效或需要核对版本兼容时。",
        "categoryId": "platform"
    },
    "embedded-captions": {
        "title": "嵌入式字幕（兼容入口）",
        "summary": "已退役的字幕技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧提示词仍写着 embedded-captions 时；新任务建议直接调用 hyperframes。",
        "categoryId": "video"
    },
    "faceless-explainer": {
        "title": "无脸解说视频（兼容入口）",
        "summary": "已退役技能的兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧工作流引用这个名称时；新任务建议直接调用 hyperframes。",
        "categoryId": "video"
    },
    "figma": {
        "title": "从 Figma 到视频",
        "summary": "把 Figma 设计作为 HyperFrames 视频的素材、品牌规范或动态组件来源，用于还原设计和动效。",
        "scenario": "手头有 figma.com 链接或 Figma 设计，要把它做成动态视频时。",
        "categoryId": "video"
    },
    "general-video": {
        "title": "通用视频（兼容入口）",
        "summary": "已退役的通用视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧提示词仍引用 general-video 时；新任务建议直接调用 hyperframes。",
        "categoryId": "video"
    },
    "genui": {
        "title": "内联交互界面",
        "summary": "在对话里通过 dsh-ui 围栏渲染交互卡片、对比、步骤、图表或自由排版的小组件。",
        "scenario": "回复需要筛选器、对比卡、可交互示意或可视化排版来帮助理解时。",
        "categoryId": "visual"
    },
    "hyperframes": {
        "title": "HyperFrames 视频制作",
        "summary": "用 HTML、CSS 和动画制作视频：从分镜与素材，到预览检查、渲染和音频合成。",
        "scenario": "要制作、修改任何 HyperFrames 视频，包括宣传片、讲解视频、音乐视频或竖屏短片时。",
        "categoryId": "video"
    },
    "hyperframes-animation": {
        "title": "HyperFrames 动画（兼容入口）",
        "summary": "已退役的动画技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧工作流引用 hyperframes-animation 时；新任务直接用 hyperframes。",
        "categoryId": "video"
    },
    "hyperframes-audio": {
        "title": "HyperFrames 音频（兼容入口）",
        "summary": "旧音频技能兼容入口，现统一转交给官方 media-use 技能。",
        "scenario": "旧提示词提到 hyperframes-audio 时；新任务直接用 media-use。",
        "categoryId": "video"
    },
    "hyperframes-cli": {
        "title": "HyperFrames 命令行",
        "summary": "使用 HyperFrames CLI 搭建工程、检查帧、编辑时间线、预览、渲染、分享以及恢复项目历史。",
        "scenario": "需要用命令行管理 HyperFrames 项目或排查渲染命令时。",
        "categoryId": "video"
    },
    "hyperframes-core": {
        "title": "HyperFrames 核心（兼容入口）",
        "summary": "已退役的核心技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧工作流引用 hyperframes-core 时；新任务直接用 hyperframes。",
        "categoryId": "video"
    },
    "hyperframes-creative": {
        "title": "HyperFrames 创意（兼容入口）",
        "summary": "已退役的创意技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧工作流引用 hyperframes-creative 时；新任务直接用 hyperframes。",
        "categoryId": "video"
    },
    "hyperframes-keyframes": {
        "title": "HyperFrames 关键帧",
        "summary": "用关键帧驱动画面随时间变化，制作入场、强调、状态过渡与镜头节奏。",
        "scenario": "需要精细控制 HyperFrames 视频里元素的逐帧动画时。",
        "categoryId": "video"
    },
    "hyperframes-registry": {
        "title": "HyperFrames 组件库",
        "summary": "查阅并复用约 450 个可直接编辑的现成组件：转场、叠层、字幕、动态文字、图表、地图、3D、镜头等。",
        "scenario": "制作 HyperFrames 前先找现成视觉组件，避免从零手写 CRT、颗粒或转场时。",
        "categoryId": "video"
    },
    "hyperframes-studio": {
        "title": "HyperFrames 工作室（兼容入口）",
        "summary": "旧工作室技能兼容入口，现统一转交给官方 hyperframes-cli 技能。",
        "scenario": "旧提示词提到 hyperframes-studio 时；新任务直接用 hyperframes-cli。",
        "categoryId": "video"
    },
    "jev-decision": {
        "title": "工具与产出评估",
        "summary": "对同一份任务状态批量提交独立问题，按选择或评分标准输出概率、分数与用量，只评估不执行动作。",
        "scenario": "要在多个工具、技能、Agent 或候选产出之间按明确标准做判断时。",
        "categoryId": "workflow"
    },
    "market-pro": {
        "title": "插件市场助手",
        "summary": "发现、比较并安全安装 DSH 插件、精选技能与 MCP 服务，也支持检查更新和批量升级。",
        "scenario": "想逛逛插件市场、找某类插件，或检查已安装插件更新时。",
        "categoryId": "platform"
    },
    "media-use": {
        "title": "视频素材与媒体制作",
        "summary": "为 HyperFrames 或一般视频获取、生成或处理音乐、音效、图片、图标、标志、配音、数字人、视频、字幕、抠像、调色和混音。",
        "scenario": "视频缺素材、画面发灰发暗，或需要生成和整理音频时。",
        "categoryId": "video"
    },
    "motion-graphics": {
        "title": "动态图形（兼容入口）",
        "summary": "已退役的动态图形技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧提示词仍写 motion-graphics 时；新任务直接用 hyperframes。",
        "categoryId": "video"
    },
    "music-to-video": {
        "title": "音乐转视频（兼容入口）",
        "summary": "已退役的音乐视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧提示词仍写 music-to-video 时；新任务直接用 hyperframes。",
        "categoryId": "video"
    },
    "office": {
        "title": "Office 办公文档",
        "summary": "创建、读取、编辑并校验 Word、PowerPoint、Excel 和 PDF 文件，支持渲染、转换和表格重算。",
        "scenario": "需要生成或修改办公文档、演示文稿、电子表格或处理 PDF 时。",
        "categoryId": "office"
    },
    "official-plugins": {
        "title": "DSH 官方插件顾问",
        "summary": "查询 DSH 官方插件与能力，例如飞书、企业微信、钉钉、腾讯会议、Notion、腾讯文档、Linear 等集成。",
        "scenario": "想知道某个能力有没有官方插件，或想找特定服务的 DSH 集成时。",
        "categoryId": "platform"
    },
    "personalized-pages": {
        "title": "个性化页面与小工具",
        "summary": "规划可留存、可反复查看的页面或小工具，例如标签页、面板、实时会话数据视图。",
        "scenario": "想为 DSH 增加一个常用页面、仪表板或可交互的小工具时。",
        "categoryId": "visual"
    },
    "pr-to-video": {
        "title": "PR 到视频（兼容入口）",
        "summary": "已退役的 PR 转视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧提示词仍写 pr-to-video 时；新任务直接用 hyperframes。",
        "categoryId": "video"
    },
    "product-launch-video": {
        "title": "产品发布视频（兼容入口）",
        "summary": "已退役的产品发布视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。",
        "scenario": "旧提示词仍写 product-launch-video 时；新任务直接用 hyperframes。",
        "categoryId": "video"
    },
    "remotion-to-hyperframes": {
        "title": "从 Remotion 迁移",
        "summary": "把已有 Remotion、Motion Canvas、Lottie、Three.js、p5.js、canvas、Manim、After Effects 或 Blender 作品迁移为可编辑的 HyperFrames 工程。",
        "scenario": "已有代码或渲染产物，想改用 HyperFrames 继续编辑时。",
        "categoryId": "video"
    },
    "reverse-any-video": {
        "title": "视频逆向复刻",
        "summary": "把任何视频文件重建为可编辑的 HyperFrames 工程，并逐帧对照原片检查动态、排版与节奏。",
        "scenario": "想逆向、复刻或照着某个现成视频做一个新的时。",
        "categoryId": "video"
    },
    "slideshow": {
        "title": "交互式幻灯片",
        "summary": "制作可在现场演示的网页幻灯片，支持步骤、片段揭示、分支热点、演讲者模式与演讲备注。",
        "scenario": "需要做一份可演示的幻灯片或 deck，而不是渲染成视频时。",
        "categoryId": "video"
    },
    "style-sampling": {
        "title": "风格化系列视频",
        "summary": "学习一个已有视频的成熟风格，再围绕新主题制作同风格的整集视频。",
        "scenario": "希望新视频像某个参考作品一样，例如拼贴解说、金融解说、科学动画或 3D 品牌解说时。",
        "categoryId": "video"
    },
    "talking-head-recut": {
        "title": "口播重剪（兼容入口）",
        "summary": "旧口播剪辑技能的兼容入口，按当前目录描述转交给官方 HyperFrames 技能处理。",
        "scenario": "旧提示词仍写 talking-head-recut 时；新任务建议直接调用 hyperframes。",
        "categoryId": "video"
    }
};
