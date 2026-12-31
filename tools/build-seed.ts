import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { SkillCategory, SkillSeed } from "../src/types.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sheet = fs.readFileSync(path.join(root, "tools", "td-skills.md"), "utf8");
const promptExamples = JSON.parse(fs.readFileSync(path.join(root, "tools", "prompt-examples.json"), "utf8")) as Record<string, unknown>;

export const categories: SkillCategory[] = [
  { id: "workflow", name: "思考与方案", description: "把需求想透、拆解步骤、比较方案，在动手前先做关键决定。", icon: "compass" },
  { id: "code", name: "编码与重构", description: "写更稳、更清晰的代码：类型、边界、结构与必要的注释。", icon: "code" },
  { id: "verify", name: "验证与调试", description: "先找根因，再用测试、审查、基准或形式化方法证明它有效。", icon: "shield" },
  { id: "express", name: "表达与理解", description: "说人话、讲清原理、写好文档，让别人真正听懂。", icon: "message" },
  { id: "context", name: "上下文与协作", description: "守住上下文、交接进度、复盘沉淀，把纠正变成长期规则。", icon: "layers" },
  { id: "visual", name: "图表与界面", description: "把结构画出来，把交互做出来：架构图、内联卡片和小工具。", icon: "palette" },
  { id: "video", name: "视频与演示", description: "从幻灯片、动态图形到完整短视频，用 HyperFrames 与媒体工具完成。", icon: "play" },
  { id: "office", name: "文档与办公", description: "Word、PowerPoint、Excel 等办公文件的创建、编辑、转换与校验。", icon: "file" },
  { id: "ai", name: "AI 与百炼", description: "调用阿里云百炼的模型、知识库、训练、部署、沙箱与托管 Agent。", icon: "sparkles" },
  { id: "platform", name: "DSH 与插件", description: "使用和扩展 DSH：插件安装更新、官方能力查询、页面与本地诊断。", icon: "plug" },
  { id: "other", name: "其他技能", description: "尚未归类的技能，可在卡片上选择更合适的分类。", icon: "box" },
];
const catIds = new Set(categories.map(c => c.id));
const tdCat: Record<string, string> = {
  "td-principle-build-the-lever": "verify",
};
const tdCategory: Record<string, string> = {
  "td-mode": "workflow", "td-architect": "workflow", "td-arena": "workflow", "td-in-your-own-words": "workflow",
  "td-interrogate": "workflow", "td-figure-it-out": "workflow", "td-sharpen": "workflow", "td-principle-attack-the-premise": "workflow",
  "td-principle-exhaust-the-design-space": "workflow", "td-principle-foundational-thinking": "workflow", "td-principle-outcome-oriented-execution": "workflow",
  "td-principle-sequence-verifiable-units": "workflow", "td-principle-never-block-on-the-human": "workflow", "td-principle-experience-first": "workflow",
  "td-principle-redesign-from-first-principles": "workflow",
  "td-typescript-best-practices": "code", "td-no-comments": "code", "td-principle-boundary-discipline": "code", "td-principle-laziness-protocol": "code",
  "td-principle-subtract-before-you-add": "code", "td-principle-migrate-callers-then-delete-legacy-apis": "code", "td-principle-minimize-reader-load": "code",
  "td-principle-model-the-domain": "code", "td-principle-type-system-discipline": "code", "td-principle-make-operations-idempotent": "code",
  "td-principle-separate-before-serializing-shared-state": "code",
  "td-benchmark-checklist": "verify", "td-blast-radius": "verify", "td-create-formal-verification": "verify", "td-create-verification": "verify",
  "td-maintain-formal-verification": "verify", "td-maintain-verification": "verify", "td-statechart": "verify", "td-principle-prove-it-works": "verify",
  "td-principle-explain-the-number": "verify", "td-principle-fix-root-causes": "verify", "td-principle-test-behavior-not-implementation": "verify",
  "td-how": "express", "td-why": "express", "td-technical-writing": "express", "td-unslop": "express", "td-reframe": "express",
  "td-recall": "context", "td-ketchup": "context", "td-ketchup-video": "context", "td-show-me-your-work": "context", "td-automate-me": "context",
  "td-correct": "context", "td-no-prose": "context", "td-principle-guard-the-context-window": "context", "td-principle-encode-lessons-in-structure": "context",
};
const tdSummary: Record<string, string> = {
  "td-mode": "先想清楚再动手，少写更稳的代码，用证据验收，并且说人话。",
  "td-unslop": "去掉套话开场、空洞排比、过度免责和重复总结，让文字像真人写的。",
  "td-automate-me": "把你反复表现出的工作偏好，沉淀成可长期使用的专属模式。",
};
const tdMeta: Record<string, SkillSeed> = {};
for (const line of sheet.split(/\r?\n/)) {
  const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*`([^`]+)`\s*\|$/);
  if (!m) continue;
  const [, title, description, name] = m;
  if (!name.startsWith("td-")) continue;
  let summary = description;
  if (tdSummary[name]) summary = tdSummary[name];
  if (tdCategory[name] && !catIds.has(tdCategory[name])) throw new Error(`bad category for ${name}`);
  const promptExample = promptExamples[name];
  if (typeof promptExample !== "string" || !promptExample.trim()) throw new Error(`missing prompt example for ${name}`);
  tdMeta[name] = { title, summary, example: promptExample.trim(), categoryId: tdCategory[name] || "workflow", origin: "poteto" };
}
for (const name of Object.keys(promptExamples)) {
  if (!tdMeta[name]) throw new Error(`prompt example has no matching td skill: ${name}`);
}

const official: Record<string, [string, string, string]> = {
  "computer-use": ["桌面电脑操作", "通过本机桌面自动化观察并操作应用窗口，支持截图、可访问性树、键鼠与剪贴板，用来操作没有 API 的图形界面。", "需要在本机桌面应用里点按、输入、截图或读取界面状态时。"],
  "dsh-badge": ["DSH 归属徽章", "为文档、PR、MR 等产出添加官方 powered by dsh 归属徽章，也提供可复用的徽章素材与片段。", "需要给文档、PR 或 MR 加上 DSH 归属徽章时。"],
  graphify: ["代码库知识图谱", "把代码库、文档或媒体转成可查询的知识图谱，发现关键节点、社区与文件关系；已有 graphify-out 时优先读图作答。", "想理解大型代码库架构、查询文件关系，或已经存在 graphify-out 知识图谱时。"],
  archify: ["图表与架构图", "把系统架构、工作流、时序、数据流、生命周期或类关系画成可交互的单文件 HTML，支持明暗主题、动效和 SVG/图片导出。", "需要画出经代码证据核对的架构图，或希望把复杂流程变成可探索的可视化时。"],
  "bailian-cli": ["百炼命令行中心", "阿里云百炼与 DashScope 的命令行入口，覆盖应用调用、向量、重排、模型目录、用量配额、工作空间、MCP 市场等。", "准备使用 bl 命令或管理百炼云端资源时。"],
  "bailian-docs-llm-wiki": ["百炼知识库查询", "查询百炼官方技术文档：模型规格、上下文窗口、价格、限流配额、API 参数、应用开发与多模态能力。", "需要权威的百炼模型参数、报错解释、限流或计费规则时。"],
  "bailian-finetune": ["百炼模型精调", "围绕微调、蒸馏训练、数据集校验上传、检查点导出、部署和评测，提供跨阶段的命令与参数指引。", "想训练或精调百炼模型，支持 SFT、LoRA、DPO、CPT、RL、OPD 等路线时。"],
  "bailian-ft": ["百炼训练与部署工作流", "覆盖数据集准备、训练与蒸馏、检查点导出、量化部署、评测以及按账单核对费用。", "要按阶段完成训练、部署、评测或核算训练费用时。"],
  "bailian-gen": ["百炼生成与多模态", "通过百炼生成图片、视频、语音，也支持图片理解、视频理解、OCR，以及全模态翻译。", "想文生图、生成视频或配音，或需要识别图片、视频内容时。"],
  "bailian-knowledge": ["个人知识库接入", "把个人资料接入长期知识库，并在后续任务中检索、引用、更新或清理这些资料。", "需要参考你过去保存的方案、客户资料或学习材料来完成任务时。"],
  "bailian-managed-agent": ["百炼托管 Agent", "用声明式的 agents.yaml 管理托管 Agent、环境、技能、部署、会话、事件与记忆，把配置当基础设施维护。", "要创建、更新、调试托管 Agent，或管理其部署、会话和记忆时。"],
  "bailian-memory": ["个人长期记忆", "记住会影响后续回答的个人背景、偏好和决定，也支持查看、忘记、暂停与恢复记忆。", "希望助手记得你的长期习惯，或过去的背景会影响当前答案时。"],
  "bailian-model-recommend": ["模型选型推荐", "先理解你的 AI 使用场景，再对比模型能力、成本与限制，给出合适的选择建议。", "面对多个模型不知道选哪个，或要规划一个 AI 功能该用什么模型时。"],
  "bailian-opd": ["纯 OPD 蒸馏", "严格按授权、校验、参数探测、预演、确认提交、验证终态的顺序执行纯模型 OPD 蒸馏。", "明确要在线蒸馏一个学生模型，且只需要 OPD 路线时。"],
  "bailian-protocol": ["百炼公共执行协议", "百炼系列技能共享的确认、版本预检、安装鉴权与错误上报约定，通常由其他百炼技能自动加载。", "一般无需直接调用；首次安装或排查 bl 鉴权、命令报错时可以参考。"],
  "bailian-sandbox": ["百炼沙箱管理", "管理百炼沙箱实例和模板，查看可用镜像、连接实例、WebShell、browser-use 或 VNC 实时画面。", "要创建、连接、暂停或释放百炼沙箱，或管理沙箱模板时。"],
  "bailian-web-search": ["百炼联网搜索", "通过 bl search web 做联网搜索；默认走模型模式，明确需要 MCP 页面列表时也可走对应路径。", "任务需要实时资讯或联网查证，并希望统一走百炼搜索入口时。"],
  "diagnose-windows-sandbox-acl": ["Windows 沙箱权限诊断", "检查 Windows 路径及其各级父目录的 ACL，定位意外的 DSH 沙箱拒绝，并在同一次运行中修复有证据的问题。", "Windows 上出现非预期的工作区写入、列目录或读取拒绝时。"],
  "dsh-doc": ["DSH 文档与开发顾问", "查阅 DeepSeek Harness 的特性、设置、插件、Agent 预设、Cordis API、工具与技能定义；也指导插件设计和调试。", "开发或排查 DSH 插件、了解某个设置或能力是否支持时。"],
  "dsh-upgrade-plugin": ["插件升级兼容修复", "定位 DSH 升级后停止加载或行为异常的已安装插件，并按兼容性要求处理升级问题。", "DSH 升级后某个插件无法加载、失效或需要核对版本兼容时。"],
  "embedded-captions": ["嵌入式字幕（兼容入口）", "已退役的字幕技能兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧提示词仍写着 embedded-captions 时；新任务建议直接调用 hyperframes。"],
  "faceless-explainer": ["无脸解说视频（兼容入口）", "已退役技能的兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧工作流引用这个名称时；新任务建议直接调用 hyperframes。"],
  figma: ["从 Figma 到视频", "把 Figma 设计作为 HyperFrames 视频的素材、品牌规范或动态组件来源，用于还原设计和动效。", "手头有 figma.com 链接或 Figma 设计，要把它做成动态视频时。"],
  "general-video": ["通用视频（兼容入口）", "已退役的通用视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧提示词仍引用 general-video 时；新任务建议直接调用 hyperframes。"],
  genui: ["内联交互界面", "在对话里通过 dsh-ui 围栏渲染交互卡片、对比、步骤、图表或自由排版的小组件。", "回复需要筛选器、对比卡、可交互示意或可视化排版来帮助理解时。"],
  hyperframes: ["HyperFrames 视频制作", "用 HTML、CSS 和动画制作视频：从分镜与素材，到预览检查、渲染和音频合成。", "要制作、修改任何 HyperFrames 视频，包括宣传片、讲解视频、音乐视频或竖屏短片时。"],
  "hyperframes-animation": ["HyperFrames 动画（兼容入口）", "已退役的动画技能兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧工作流引用 hyperframes-animation 时；新任务直接用 hyperframes。"],
  "hyperframes-audio": ["HyperFrames 音频（兼容入口）", "旧音频技能兼容入口，现统一转交给官方 media-use 技能。", "旧提示词提到 hyperframes-audio 时；新任务直接用 media-use。"],
  "hyperframes-cli": ["HyperFrames 命令行", "使用 HyperFrames CLI 搭建工程、检查帧、编辑时间线、预览、渲染、分享以及恢复项目历史。", "需要用命令行管理 HyperFrames 项目或排查渲染命令时。"],
  "hyperframes-core": ["HyperFrames 核心（兼容入口）", "已退役的核心技能兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧工作流引用 hyperframes-core 时；新任务直接用 hyperframes。"],
  "hyperframes-creative": ["HyperFrames 创意（兼容入口）", "已退役的创意技能兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧工作流引用 hyperframes-creative 时；新任务直接用 hyperframes。"],
  "hyperframes-keyframes": ["HyperFrames 关键帧", "用关键帧驱动画面随时间变化，制作入场、强调、状态过渡与镜头节奏。", "需要精细控制 HyperFrames 视频里元素的逐帧动画时。"],
  "hyperframes-registry": ["HyperFrames 组件库", "查阅并复用约 450 个可直接编辑的现成组件：转场、叠层、字幕、动态文字、图表、地图、3D、镜头等。", "制作 HyperFrames 前先找现成视觉组件，避免从零手写 CRT、颗粒或转场时。"],
  "hyperframes-studio": ["HyperFrames 工作室（兼容入口）", "旧工作室技能兼容入口，现统一转交给官方 hyperframes-cli 技能。", "旧提示词提到 hyperframes-studio 时；新任务直接用 hyperframes-cli。"],
  "jev-decision": ["工具与产出评估", "对同一份任务状态批量提交独立问题，按选择或评分标准输出概率、分数与用量，只评估不执行动作。", "要在多个工具、技能、Agent 或候选产出之间按明确标准做判断时。"],
  "market-pro": ["插件市场助手", "发现、比较并安全安装 DSH 插件、精选技能与 MCP 服务，也支持检查更新和批量升级。", "想逛逛插件市场、找某类插件，或检查已安装插件更新时。"],
  "media-use": ["视频素材与媒体制作", "为 HyperFrames 或一般视频获取、生成或处理音乐、音效、图片、图标、标志、配音、数字人、视频、字幕、抠像、调色和混音。", "视频缺素材、画面发灰发暗，或需要生成和整理音频时。"],
  "motion-graphics": ["动态图形（兼容入口）", "已退役的动态图形技能兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧提示词仍写 motion-graphics 时；新任务直接用 hyperframes。"],
  "music-to-video": ["音乐转视频（兼容入口）", "已退役的音乐视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧提示词仍写 music-to-video 时；新任务直接用 hyperframes。"],
  office: ["Office 办公文档", "创建、读取、编辑并校验 Word、PowerPoint、Excel 和 PDF 文件，支持渲染、转换和表格重算。", "需要生成或修改办公文档、演示文稿、电子表格或处理 PDF 时。"],
  "official-plugins": ["DSH 官方插件顾问", "查询 DSH 官方插件与能力，例如飞书、企业微信、钉钉、腾讯会议、Notion、腾讯文档、Linear 等集成。", "想知道某个能力有没有官方插件，或想找特定服务的 DSH 集成时。"],
  "personalized-pages": ["个性化页面与小工具", "规划可留存、可反复查看的页面或小工具，例如标签页、面板、实时会话数据视图。", "想为 DSH 增加一个常用页面、仪表板或可交互的小工具时。"],
  "pr-to-video": ["PR 到视频（兼容入口）", "已退役的 PR 转视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧提示词仍写 pr-to-video 时；新任务直接用 hyperframes。"],
  "product-launch-video": ["产品发布视频（兼容入口）", "已退役的产品发布视频技能兼容入口，统一转交给当前官方 HyperFrames 技能。", "旧提示词仍写 product-launch-video 时；新任务直接用 hyperframes。"],
  "remotion-to-hyperframes": ["从 Remotion 迁移", "把已有 Remotion、Motion Canvas、Lottie、Three.js、p5.js、canvas、Manim、After Effects 或 Blender 作品迁移为可编辑的 HyperFrames 工程。", "已有代码或渲染产物，想改用 HyperFrames 继续编辑时。"],
  "reverse-any-video": ["视频逆向复刻", "把任何视频文件重建为可编辑的 HyperFrames 工程，并逐帧对照原片检查动态、排版与节奏。", "想逆向、复刻或照着某个现成视频做一个新的时。"],
  slideshow: ["交互式幻灯片", "制作可在现场演示的网页幻灯片，支持步骤、片段揭示、分支热点、演讲者模式与演讲备注。", "需要做一份可演示的幻灯片或 deck，而不是渲染成视频时。"],
  "style-sampling": ["风格化系列视频", "学习一个已有视频的成熟风格，再围绕新主题制作同风格的整集视频。", "希望新视频像某个参考作品一样，例如拼贴解说、金融解说、科学动画或 3D 品牌解说时。"],
  "talking-head-recut": ["口播重剪（兼容入口）", "旧口播剪辑技能的兼容入口，按当前目录描述转交给官方 HyperFrames 技能处理。", "旧提示词仍写 talking-head-recut 时；新任务建议直接调用 hyperframes。"],
};
const officialCat: Record<string, string> = {
  archify: "visual", genui: "visual", "personalized-pages": "visual", office: "office",
  figma: "video", slideshow: "video", "media-use": "video", "style-sampling": "video", "reverse-any-video": "video", "remotion-to-hyperframes": "video",
  "jev-decision": "workflow",
  "diagnose-windows-sandbox-acl": "platform", "dsh-doc": "platform", "dsh-upgrade-plugin": "platform", "market-pro": "platform", "official-plugins": "platform",
  "computer-use": "platform", "dsh-badge": "platform", graphify: "code",
};
for (const key of Object.keys(official)) {
  if (!officialCat[key]) officialCat[key] = key.startsWith("bailian-") ? "ai" : key.startsWith("hyperframes") || ["embedded-captions", "faceless-explainer", "general-video", "motion-graphics", "music-to-video", "pr-to-video", "product-launch-video", "talking-head-recut"].includes(key) ? "video" : "other";
}
// Matt Pocock《Skills For Real Engineers》1.3.2 的插件清单（engineering + productivity），排除 in-progress、frozen misc 与重复项。
const matt: Record<string, { title: string; summary: string; example: string; categoryId: string }> = {
  "ask-matt": { title: "该用哪个技能", summary: "Matt 工作流的入口路由器：先读对应技能原文，再按当前情境推荐主流程或旁路步骤。", example: "我想把一个模糊需求落地，该从 grill-me、to-spec 还是 wayfinder 开始？", categoryId: "workflow" },
  "code-review": { title: "代码审查：规范与规格", summary: "从固定基线起沿双轴审查改动：一边核对仓库编码规范，一边核对是否忠实实现原始需求，由并行子代理分别给出报告。", example: "审查从 main 到当前分支的改动，分别看编码规范和是否符合原始规格。", categoryId: "verify" },
  "codebase-design": { title: "深模块设计", summary: "用深模块、接缝、接口深度、杠杆与局部性等共享词汇设计模块，让更多行为藏在更小接口之后，更可测试也更易被代理理解。", example: "这个模块接口太浅，帮我找值得加深的接缝并比较两种设计。", categoryId: "code" },
  "diagnosing-bugs": { title: "难 Bug 诊断循环", summary: "面向难 bug 和性能回退的分阶段诊断：先建立能变红的反馈环，再最小化、提假设、加观测、修复并补回归测试。", example: "这个偶发卡顿很难复现，按诊断循环先建立一个能稳定失败的反馈环。", categoryId: "verify" },
  "domain-modeling": { title: "领域建模与术语表", summary: "持续打磨项目领域模型：用术语表挑战用词，用边界场景压力测试，并把关键决定写进 GLOSSARY.md 与 ADR。", example: "把结算模块里含义不清的术语理清，更新术语表和关键决策记录。", categoryId: "code" },
  "grill-with-docs": { title: "边追问边沉淀文档", summary: "高强度的计划或设计访谈，同时构建领域模型，在追问过程中更新术语表与 ADR。", example: "对我的同步方案做一轮深度追问，并把关键术语和取舍写进文档。", categoryId: "workflow" },
  "implement": { title: "按规格或工单实现", summary: "基于规格或工单落地代码：先取工单确认标题，行为变更前调用 tdd，完成后提交并调用 code-review 复查。", example: "按这份规格和拆分好的工单开始实现，每个行为先走 TDD。", categoryId: "code" },
  "implement-spec": { title: "整份规格并行实现", summary: "把整份规格的工单当作任务图，在独立 worktree 中并行派发就绪前沿的实现子代理，汇入集成分支并以 code-review 收尾。", example: "这份规格已拆成带依赖的工单，按任务图并行实现并汇入集成分支。", categoryId: "code" },
  "improve-codebase-architecture": { title: "代码库架构体检", summary: "扫描代码库里的模块深化机会，生成可视化 HTML 报告，再逐项追问并挑选值得做的改造。", example: "体检这个仓库，找出最值得做的模块深化改造并做成 HTML 报告。", categoryId: "code" },
  "pr": { title: "撰写 PR 说明", summary: "按固定形状写 PR 正文：用最小可视化讲清摘要，给出前后证据，并标注合并风险、单向或双向门与影响范围。", example: "根据当前分支的提交和测试结果，写一份带证据和风险判断的 PR 说明。", categoryId: "express" },
  "prototype": { title: "一次性原型验证", summary: "用可丢弃的原型回答设计问题：状态或逻辑用单个可分享 HTML，界面可做几个差异明显、可切换的变体。", example: "先做一个一次性原型验证这个状态机的手感，再决定怎么实现。", categoryId: "workflow" },
  "research": { title: "一手资料调研", summary: "派后台代理对照高可信一手资料（官方文档、源码、规范）调查问题，把带引用的发现写成 Markdown 文件留在仓库。", example: "调研这个 API 的官方限制和源码行为，把带出处的结论保存成笔记。", categoryId: "workflow" },
  "retro": { title: "编码会话复盘", summary: "回看一次编码会话，按严重度提出代理环境的改进：导航线索、自动检查、编码规范、引导文件、工具经济与信息获取。", example: "复盘这次调试会话，指出最该补的自动检查和代理环境改进。", categoryId: "context" },
  "setup-matt-pocock-skills": { title: "初始化 Matt 技能工作流", summary: "每个仓库运行一次：配置问题跟踪器、分诊标签词汇与领域文档布局，生成其他工程技能需要的代理文档。", example: "把这个仓库配置成适合 Matt Pocock 工程技能的工作区，先问我用哪个问题跟踪器。", categoryId: "workflow" },
  "tdd": { title: "测试驱动开发（红绿循环）", summary: "红→绿参考与规则：什么是好测试、接缝放在哪、常见反模式与循环纪律，以垂直切片在公共接口上逐条交付。", example: "用 TDD 给结算功能定好几个接缝，从第一条红绿切片开始。", categoryId: "verify" },
  "to-spec": { title: "把当前对话整理成规格", summary: "不做额外访谈，直接把当前对话综合成规格并发布到项目问题跟踪器。", example: "把刚才讨论的方案整理成规格，发布到项目跟踪器。", categoryId: "workflow" },
  "to-tickets": { title: "把计划拆成工单", summary: "把计划、规格或当前对话拆成一组带阻塞关系的示踪子弹工单，可写成文本文件，也可在真实跟踪器里建原生阻塞链接。", example: "把这份规格拆成能独立验证的工单，并标明阻塞关系。", categoryId: "workflow" },
  "triage": { title: "问题与 PR 分诊", summary: "按分诊角色状态机推进议题和外部 PR：分类、验证、必要时追问，再路由到下一步。", example: "分诊这批新 issue 和外部 PR，先分类并核对是否可复现。", categoryId: "workflow" },
  "wayfinder": { title: "大型任务路线图", summary: "把超过单个代理会话容量的大块工作规划成问题跟踪器上的共享决策地图，逐个解决决策工单直到路径清晰。", example: "这次平台迁移超出一次会话能装下的范围，帮我画一张决策地图并逐项攻克。", categoryId: "workflow" },
  "wizard": { title: "交互式 Bash 向导", summary: "生成交互式 bash 向导，带人完成只有本人能做的步骤：开通基础设施、设置凭据或 CI 密钥、操作第三方控制台或执行一次性迁移切换。", example: "写一个向导带我完成新项目的云凭据和 CI 密钥配置。", categoryId: "code" },
  "grill-me": { title: "追问式需求澄清", summary: "对计划或设计做不留盲点的高强度访谈，直到设计树的每个分支都被解决。", example: "别急着写代码，先对这个同步方案做一轮毫不留情的追问。", categoryId: "workflow" },
  "grilling": { title: "连续追问原语", summary: "可复用的深度访谈原语：围绕计划、决策或想法连续追问，直到所有分支都明确，是 grill-me 与 grill-with-docs 的底层能力。", example: "用连续追问帮我把这个决定的每个分支都定清楚。", categoryId: "workflow" },
  "handoff": { title: "会话交接文档", summary: "把当前对话压缩成一份交接文档，写明时间、已验证状态和下一步建议技能，让另一个代理能立即接手。", example: "把当前进度整理成交接文档，我要换一个代理继续做。", categoryId: "context" },
  "teach": { title: "多轮工作区教学", summary: "把教与学变成一个持续工作区：围绕学习使命组织资源、学习记录与单课 HTML，用检索练习和间隔复习在多轮会话中真正掌握新技能或概念。", example: "我想用几轮时间学会事件溯源，帮我建一个教学计划和学习记录。", categoryId: "express" },
  "to-questionnaire": { title: "把决策变成问卷", summary: "当你无法独自回答一个决策时，把它变成给知情者填写的 Markdown 问卷；先追问发送对象与所需回报，再组织问题。", example: "把这个需要负责人拍板的权限方案变成一份可以异步填写的问卷。", categoryId: "context" },
  "wait-what": { title: "没听懂，换个说法", summary: "当上一条消息没听懂时，用 ASD-STE100 简化技术英语和项目术语表重新讲清楚，并补上缺少的上下文。", example: "等等，我完全没跟上，用 GLOSSARY 里的说法重新讲一遍。", categoryId: "express" },
  "writing-for-agents": { title: "写给代理看的文档", summary: "写和维护面向代理的文档：技能、AGENTS.md/CLAUDE.md，以及任何代理通过指针才能到达的文档。", example: "按代理可执行的写法重写这个技能和 AGENTS.md。", categoryId: "express" },
};
const meta: Record<string, SkillSeed> = { ...tdMeta };
for (const [name, [title, summary]] of Object.entries(official)) {
  const categoryId = officialCat[name];
  if (!categoryId) throw new Error(`missing category for ${name}`);
  meta[name] = { title, summary, categoryId };
}
for (const [name, value] of Object.entries(matt)) {
  if (!catIds.has(value.categoryId)) throw new Error(`unknown category for ${name}: ${value.categoryId}`);
  if (meta[name]) throw new Error(`duplicate seed metadata for ${name}`);
  meta[name] = { ...value, origin: "matt" };
}
for (const [name, value] of Object.entries(meta)) {
  if (!catIds.has(value.categoryId)) throw new Error(`unknown category ${name}: ${value.categoryId}`);
}
const out = `// 由 tools/build-seed.ts 生成，请勿手动编辑。\nimport type { SkillCategory, SkillSeed } from "./types.js";\n\nexport const DEFAULT_CATEGORIES: SkillCategory[] = ${JSON.stringify(categories, null, 2)};\n\nexport const SEED_META: Record<string, SkillSeed> = ${JSON.stringify(meta, null, 2)};\n`;
fs.writeFileSync(path.join(root, "src", "seed.ts"), out, "utf8");
console.log(JSON.stringify({ td: Object.keys(tdMeta).length, examples: Object.keys(promptExamples).length, official: Object.keys(official).length, matt: Object.keys(matt).length, seed: Object.keys(meta).length, categories: categories.length }));
