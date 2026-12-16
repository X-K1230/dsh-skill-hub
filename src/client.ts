import type { Catalog, CatalogCategory, ComposerActions, HubStateView, SkillKind, SkillTagInfo, SkillView, UsageEntry } from "./types.js";

declare global {
  interface Window {
    __ModuleLoader__: { load(definition: { id: string; factory: (require: (id: string) => unknown) => { inject?: string[]; apply?: (ctx: HubSlotContext) => void } }): void };
  }
}

interface Toast { id: number; message: string; type: string }
interface ClientGlobals extends HubStateView { catalog: Catalog | null; loading: boolean; error: string | null; picker: boolean; manager: boolean; toast: Toast | null; cwd: string | null; draft: string; composerActions: ComposerActions | null; lastLoadedAt: number }
type CommandHit = { start: number; end: number };
type Tone = { color: string; soft: string };
interface PanelPosition { left: number; bottom: number; width: number; height: number }
interface SkillDraft { title: string; summary: string; scenario: string; categoryId: string; hidden: boolean }
interface SkillCardProps { skill: SkillView; category: CatalogCategory; tone: Tone; onPick: () => void }
interface CategoryRowProps { category: CatalogCategory; index: number; total: number; tone: Tone; busy: boolean; onMove: (delta: number) => void }
interface BrowseTag extends SkillTagInfo { count: number; total: number }
interface SkillGroupView { category: CatalogCategory; items: SkillView[] }
interface BrowseModel {
  categories: CatalogCategory[]; visible: SkillView[]; needle: string; activeId: string; activeTag: string; scoped: SkillView[];
  tags: BrowseTag[]; matches: SkillView[]; activeTagInfo: SkillTagInfo | null; filterNotes: string[]; groups: SkillGroupView[];
  activeCategory: CatalogCategory | null; activeTone: Tone; totalVisible: number;
}
interface HubApi { ok?: boolean; error?: { message?: string }; value?: unknown }
interface HubSlotContext { effect(callback: () => unknown, label?: string): void; slots: { inject(name: string, callback: () => unknown): unknown; register(options: { name: string; id: string; order: number; label: () => string }, component: unknown): unknown } }
interface FallbackResult { ok: boolean; error?: string; existing?: boolean; deduped?: boolean; fallback?: boolean }

window.__ModuleLoader__.load({
  id: "dsh-skill-hub",
  factory: (require: (id: string) => unknown) => {
    const module: { exports: { inject?: string[]; apply?: (ctx: HubSlotContext) => void } } = { exports: {} };
    const exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const React = require("react") as typeof import("react");
    const ReactDOM = require("react-dom") as typeof import("react-dom");
    const h = React.createElement;
    const { useState, useEffect, useLayoutEffect, useRef } = React;
    const BASE = "/_dsh/dsh-skill-hub";
    // BEGIN PROMPT EXAMPLES (generated from tools/prompt-examples.json)
    const DEFAULT_PROMPT_EXAMPLES: Record<string, string> =     {
      "td-architect": "先帮我设计订单退款的类型和状态流，确认结构正确后再写代码。",
      "td-arena": "针对缓存失效方案，给我三个独立实现，再比较选出最好的。",
      "td-automate-me": "把我每次先看证据再改代码的偏好，沉淀成一个专属工作模式。",
      "td-benchmark-checklist": "这个接口提速了三倍，帮我审查测量是否可靠、有没有混入缓存影响。",
      "td-blast-radius": "我只改了两行权限判断，帮我查 diff 之外还可能影响哪些入口。",
      "td-bro": "刚才那段关于事件循环的解释太绕了，用大白话再讲一遍。",
      "td-correct": "我又把金额转成浮点数了，请加一道约束，让这类错误别再发生。",
      "td-create-formal-verification": "为支付回调的幂等性建一套形式化验证，找出能重复入账的反例。",
      "td-create-verification": "给这个待办应用建一份按真实用户路径操作的验收技能，并附上证据。",
      "td-figure-it-out": "整个项目从 Jest 迁到 Vitest，没有现成脚本；交给你探索并逐步验证。",
      "td-how": "登录请求从点击按钮到写进会话是怎么跑的？新加审计逻辑该放哪一层？",
      "td-in-your-own-words": "先别动手，用你自己的话说说，我到底要解决什么问题、有哪些约束。",
      "td-interrogate": "提交前帮我对抗审查这个并发改动，从多个视角找能复现的竞态和漏洞。",
      "td-ketchup": "我刚回来，用大白话讲讲你改了哪些地方，还有哪些决定等我拍板。",
      "td-ketchup-video": "把这半小时的修复进展做成带字幕的短视频，等我决定的事项列在下面。",
      "td-maintain-formal-verification": "支付并发逻辑改过了，请检查形式化验证是否仍覆盖新代码并更新重跑。",
      "td-maintain-verification": "功能地图过时了：请核对源码、亲自实跑每个功能，并更新验收技能。",
      "td-mode": "按土豆姐的方法深度重构：先想清楚，少写代码，用真实运行证明有效。",
      "td-no-comments": "清理这个模块的注释：只留真正有用的为什么，其余都删掉。",
      "td-no-prose": "检查这份给代理看的说明，能改成类型和测试约束的规则就别写成散文。",
      "td-principle-attack-the-premise": "这两种修法都卡在同一条校验上，先别再打补丁，怀疑一下我们共同的前提。",
      "td-principle-boundary-discipline": "接入外部支付回调时，先划清在哪儿校验和解析，别让不可信数据进核心。",
      "td-principle-build-the-lever": "手工核对三百个页面太慢了，先造个能批量检查的脚本当杠杆。",
      "td-principle-encode-lessons-in-structure": "这话你第二次问了：把教训做成工具或规则并验证，别只记在文档里。",
      "td-principle-exhaust-the-design-space": "这个全新的拖拽交互没有先例，先把小而完整的设计空间列出来逐一比较。",
      "td-principle-experience-first": "这个功能到底要不要做？先从用户完成任务的体验出发讨论取舍。",
      "td-principle-explain-the-number": "你报的吞吐提升是怎么测的？拆开讲讲每个数字的来源、限制和可信度。",
      "td-principle-fix-root-causes": "数据库连接偶尔超时，别急着加重试，帮我找到真正的原因再修。",
      "td-principle-foundational-thinking": "写同步逻辑前，先把核心数据类型、状态模型和共享方式想清楚。",
      "td-principle-guard-the-context-window": "接下来要读几十个大日志，先规划怎么筛选和分批，别让上下文被撑爆。",
      "td-principle-laziness-protocol": "看看这次改动能不能删掉重复代码，不要新增抽象层、包装器或配置。",
      "td-principle-make-operations-idempotent": "设计数据迁移命令时要能在中途崩溃后安全重跑，不会重复写入。",
      "td-principle-migrate-callers-then-delete-legacy-apis": "新接口好了以后，把全部调用方迁过去，再删掉旧接口，别留兼容壳。",
      "td-principle-minimize-reader-load": "这段状态机太难追了，帮我重写，让新同事少在脑里记几个特例。",
      "td-principle-model-the-domain": "订单状态和支付状态散落各处，先给领域建模，再把状态流转放进类型。",
      "td-principle-never-block-on-the-human": "这个本地重命名可逆也在需求里，不用等我批准，先做完再告诉我。",
      "td-principle-outcome-oriented-execution": "这次先迁移数据层再迁接口，计划已定，请一直做到全部切换完成。",
      "td-principle-prove-it-works": "先别宣布修好了，用真实用户路径跑一遍，把能证明它生效的证据给我看。",
      "td-principle-redesign-from-first-principles": "每次加权限都要打补丁，说明设计不对；从第一性原理重新设计权限模型。",
      "td-principle-separate-before-serializing-shared-state": "多个任务会同时写配置，先按所有权拆开状态，再处理必须串行的部分。",
      "td-principle-sequence-verifiable-units": "这次大清理先切成能单独验证的小步，按顺序做，每步都留下可检查的证据。",
      "td-principle-subtract-before-you-add": "重写缓存层前先删掉废弃实现和重复逻辑，看看真正还需要新增什么。",
      "td-principle-test-behavior-not-implementation": "这个测试绑定了内部私有方法，改成只验证用户可观察的行为。",
      "td-principle-type-system-discipline": "用判别联合重写这个加载状态，让加载中、失败、成功不可能同时存在。",
      "td-recall": "离开一阵子了，根据聊天和工作区现状，告诉我做到哪、接下来做什么。",
      "td-reflect": "把这次排查的教训复盘一下，有价值的就落到现有技能或规则文件里。",
      "td-reframe": "别再一直打补丁了，帮我们找更准确的领域术语，重新框定到底在解决什么。",
      "td-sharpen": "把这需求磨锋利：给文档工具加多格式导出，不扩范围，说清目标和验收。",
      "td-show-me-your-work": "这次迁移要跑很久，请每做一个决定就记下内容、原因、证据和结果。",
      "td-statechart": "把订单取消的并发流程建成 TLA+ 模型，用 TLC 检查是否可能同时退款两次。",
      "td-swarm": "并行调查这五个可疑模块的启动性能，收齐后去重核验，给我一份汇总。",
      "td-tdd": "支付金额四舍五入的 bug 先写一个能稳定复现的失败测试，再最小修复。",
      "td-teach": "带我理解这个权限缓存改动：它原来怎么跑、为什么改、现在怎么保证有效。",
      "td-technical-writing": "按技术写作规范检查这份 README，让新用户能按步骤跑起来，术语前后一致。",
      "td-typescript-best-practices": "审查这份 TS 接口，用 branded type 区分 userId 和 orderId，别让它们混用。",
      "td-unslop": "把这段发布说明去掉 AI 腔：删掉套话开场、排比和总结，直接说改动。",
      "td-why": "订单服务为什么用事务发件箱而不用直接发事件？查提交和讨论，引用作者的话。"
    };
    // END PROMPT EXAMPLES

    // ---------- 模块状态与同源桥 ----------
    const G: ClientGlobals = {
      catalog: null,
      loading: false,
      error: null,
      picker: false,
      manager: false,
      tab: "skills",
      activeCat: "all",
      activeTag: "all",
      query: "",
      toast: null,
      cwd: null,
      draft: "",
      composerActions: null,
      lastLoadedAt: 0,
    };
    const listeners = new Set<() => void>();
    let toastTimer: ReturnType<typeof setTimeout> | undefined;
    let loadSeq = 0;
    let currentLoad: Promise<Catalog | null> | null = null;

    function emit() {
      for (const listener of Array.from(listeners)) {
        try { listener(); } catch (_) { /* 单个订阅失效不影响其它界面 */ }
      }
    }

    function useStore() {
      const [, force] = React.useReducer((n) => n + 1, 0);
      useEffect(() => {
        listeners.add(force);
        return () => { listeners.delete(force); };
      }, []);
      return G;
    }

    async function api(path: string, body?: unknown): Promise<unknown> {
      const init: RequestInit = body === undefined
        ? { method: "GET", headers: { "accept": "application/json" } }
        : { method: "POST", headers: { "content-type": "application/json", "accept": "application/json" }, body: JSON.stringify(body) };
      let response;
      try {
        response = await fetch(BASE + path, init);
      } catch (_) {
        throw new Error("连接不上技能中心服务，请确认插件宿主已加载。");
      }
      let payload: HubApi | null;
      try { payload = await response.json(); } catch (_) { throw new Error("技能中心返回了无法识别的内容。"); }
      if (!response.ok || !payload || payload.ok !== true) throw new Error(payload && payload.error && payload.error.message ? payload.error.message : "操作没有成功，请稍后重试。");
      return payload.value;
    }

    function normalizeCatalog(value: Catalog | null | undefined): Catalog | null | undefined {
      if (!value || !Array.isArray(value.skills)) return value;
      let changed = false;
      const skills = value.skills.map((skill): SkillView => {
        if (!skill || typeof skill.name !== "string" || !skill.defaults) return skill;
        const example = DEFAULT_PROMPT_EXAMPLES[skill.name];
        if (!example) return skill;
        const canonical = `/${skill.name}\n例：${example}`;
        const legacyDefault = typeof skill.defaults.scenario === "string" && skill.defaults.scenario !== canonical;
        if (!legacyDefault) return skill;
        const scenario = skill.scenario === skill.defaults.scenario ? canonical : skill.scenario;
        const next = { ...skill, scenario, defaults: { ...skill.defaults, scenario: canonical } };
        changed = true;
        return next;
      });
      return changed ? { ...value, skills } : value;
    }

    async function reloadCatalog(options?: { force?: boolean }): Promise<Catalog | null> {
      const force = !!(options && options.force);
      if (currentLoad && !force) return currentLoad;
      const seq = ++loadSeq;
      G.loading = true;
      if (!G.catalog) G.error = null;
      emit();
      const job = (async () => {
        try {
          const query = G.cwd ? `?cwd=${encodeURIComponent(G.cwd)}` : "";
          const value = await api(`/catalog${query}`) as Catalog;
          if (seq !== loadSeq) return G.catalog;
          G.catalog = normalizeCatalog(value) ?? null;
          G.error = null;
          G.lastLoadedAt = Date.now();
          return G.catalog;
        } catch (err) {
          if (seq === loadSeq) G.error = err instanceof Error ? err.message : String(err);
          return G.catalog;
        } finally {
          if (seq === loadSeq) G.loading = false;
          emit();
        }
      })();
      currentLoad = job;
      try { return await job; } finally { if (currentLoad === job) currentLoad = null; }
    }

    function notify(message: string, type?: string): void {
      const id = Date.now() + Math.random();
      G.toast = { id, message, type: type || "success" };
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        if (G.toast && G.toast.id === id) { G.toast = null; emit(); }
      }, 3000);
      emit();
    }

    function openPicker() {
      if (!G.catalog && !G.loading) reloadCatalog();
      G.picker = true;
      G.manager = false;
      G.activeCat = "all";
      G.activeTag = "all";
      G.query = "";
      G.toast = null;
      emit();
    }

    function closePicker() {
      if (!G.picker) return;
      G.picker = false;
      emit();
    }

    function openManager() {
      if (!G.catalog && !G.loading) reloadCatalog();
      G.picker = false;
      G.manager = true;
      G.tab = "skills";
      G.toast = null;
      emit();
    }

    function closeManager() {
      G.manager = false;
      G.toast = null;
      emit();
    }

    function commandHits(draft: unknown, name: string): CommandHit[] {
      const text = typeof draft === "string" ? draft : "";
      const escaped = String(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(`(^|\\s)\\/${escaped}(?=\\s|$)`, "g");
      const hits: CommandHit[] = [];
      let match;
      while ((match = pattern.exec(text)) !== null) hits.push({ start: match.index, end: pattern.lastIndex });
      return hits;
    }

    function compactRepeatedCommand(draft: string, name: string): string {
      const hits = commandHits(draft, name);
      if (hits.length < 2) return draft;
      let result = draft;
      for (let index = hits.length - 1; index >= 1; index -= 1) {
        const hit = hits[index]!;
        result = result.slice(0, hit.start) + result.slice(hit.end);
      }
      return result.replace(/[ \t]{2,}/g, " ");
    }

    function insertCommand(name: string): FallbackResult {
      const actions = G.composerActions;
      const token = `/${name} `;
      if (!actions) return { ok: false, error: "输入框还没准备好，请稍后再试。" };
      const current = typeof G.draft === "string" ? G.draft : "";
      const existing = commandHits(current, name);
      if (existing.length > 1) {
        if (typeof actions.setDraft === "function") {
          try {
            actions.setDraft(compactRepeatedCommand(current, name));
            return { ok: true, deduped: true };
          } catch (_) { /* 降级为保持已有指令，不继续追加 */ }
        }
        return { ok: true, existing: true };
      }
      if (existing.length === 1) return { ok: true, existing: true };
      try {
        if (typeof actions.captureInsertion === "function" && typeof actions.insertText === "function") {
          const cap = actions.captureInsertion();
          if (cap && typeof cap.draftRev === "number" && Number.isFinite(cap.draftRev) && typeof cap.start === "number" && Number.isFinite(cap.start) && typeof cap.end === "number" && Number.isFinite(cap.end)) {
            const atEnd = cap.start === cap.end && cap.start >= current.length;
            const gap = atEnd && current && !/\s$/.test(current) ? " " : "";
            const done = actions.insertText(gap + token, { draftRev: cap.draftRev, start: cap.start, end: cap.end });
            if (done === true) return { ok: true };
          }
        }
      } catch (_) { /* 原生编辑原语不可用时走整框写入 */ }
      try {
        if (typeof actions.setDraft === "function") {
          let existing = current;
          if (!existing) {
            const root = document.querySelector('[data-composer-card] [contenteditable="true"]');
            existing = root ? String((root as HTMLElement).innerText || root.textContent || "").replace(/\u00a0/g, " ") : "";
          }
          const fallbackHits = commandHits(existing, name);
          if (fallbackHits.length > 1) {
            actions.setDraft(compactRepeatedCommand(existing, name));
            return { ok: true, deduped: true, fallback: true };
          }
          if (fallbackHits.length === 1) return { ok: true, existing: true };
          if (existing.endsWith("\n\n")) existing = existing.replace(/\n+$/, "\n");
          const gap = existing && !/\s$/.test(existing) ? " " : "";
          actions.setDraft(existing + gap + token);
          return { ok: true, fallback: true };
        }
      } catch (_) { /* 交给调用方提示 */ }
      return { ok: false, error: "没能写入输入框，请先点一下输入框再试。" };
    }

    function chooseSkill(skill: SkillView): void {
      const result = insertCommand(skill.name);
      if (!result.ok) { notify(result.error || "没能写入输入框，请稍后再试。", "error"); return; }
      G.picker = false;
      G.manager = false;
      G.toast = null;
      emit();
      api("/usage/bump", { name: skill.name }).then((rawUsage) => {
        const usage = rawUsage as UsageEntry;
        if (!G.catalog) return;
        const target = G.catalog.skills.find((item) => item.name === skill.name);
        if (target) {
          if (target.usageCount === 0) G.catalog.stats.inserted += 1;
          target.usageCount = usage.count;
          target.lastUsedAt = usage.lastUsedAt;
        }
        emit();
      }).catch(() => { /* 计数失败不影响已完成的插入 */ });
    }

    // ---------- 图标与配色 ----------
    const ICONS: Record<string, string> = {
      hub: '<rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/><path d="M17.25 13.5v7.5M13.5 17.25h7.5"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
      x: '<path d="M18 6 6 18M6 6l12 12"/>',
      sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
      corner: '<path d="M20 5v6a4 4 0 0 1-4 4H5"/><path d="m9 11-4 4 4 4"/>',
      compass: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-1.9 5.3-5.3 1.9 1.9-5.3z"/>',
      code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
      shield: '<path d="M12 21s7.5-3.6 7.5-9.5V5.5L12 3 4.5 5.5v6C4.5 17.4 12 21 12 21z"/><path d="m8.6 11.8 2.3 2.3 4.4-4.6"/>',
      message: '<path d="M20.5 11.5a7.5 7.5 0 0 1-8 7.5 9 9 0 0 1-3.7-.9L4 19.8l1.4-4A7.2 7.2 0 0 1 4.5 12a7.5 7.5 0 0 1 8-7.5 7.5 7.5 0 0 1 8 7z"/><path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01"/>',
      layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
      palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2.1-.8 2.1-1.8 0-.8-.5-1.2-.5-2 0-1 .8-1.7 2-1.7h1.8c2 0 3.6-1.3 3.6-3.8C21 6.8 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/>',
      play: '<rect x="3" y="4" width="18" height="15" rx="3"/><path d="m10 8 5 3.5-5 3.5z"/><path d="M8 22h8"/>',
      file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
      sparkles: '<path d="m12 3 1.8 4.8L18 9.5l-4.2 1.9L12 16l-1.8-4.6L6 9.5l4.2-1.7z"/><path d="m19 14 .8 2.1L22 17l-2.2.9L19 20.5l-.8-2.6L16 17l2.2-.9zM5 15l.7 1.6L7.5 17l-1.8.7L5 19.5l-.7-1.8L2.5 17l1.8-.4z"/>',
      plug: '<path d="m9 2 1 6M15 2l-1 6M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v4"/>',
      box: '<path d="m12 2.5 8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2z"/><path d="m3.5 7.2 8.5 4.8 8.5-4.8M12 12v9.5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
      up: '<path d="m6 14 6-6 6 6"/>',
      down: '<path d="m6 10 6 6 6-6"/>',
      check: '<path d="m5 12 4.5 4.5L19 7"/>',
      alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
      refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 8.2A7 7 0 0 1 18.8 9M5.2 15A7 7 0 0 0 17.9 15.8"/>',
      eye: '<path d="M2 12s3.7-6.5 10-6.5S22 12 22 12s-3.7 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
      off: '<path d="m3 3 18 18M10.6 5.7c.5-.1.9-.1 1.4-.1 6.3 0 10 6.4 10 6.4a16 16 0 0 1-2.6 3.2M6.1 6.8C3.5 8.7 2 12 2 12s3.7 6.5 10 6.5c1.4 0 2.7-.3 3.9-.8M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
      mouse: '<path d="M5 4l14 6.2-6.2 1.9L11 18.5z"/><path d="m13 13 5 5"/>',
      undo: '<path d="M8 5 3 10l5 5M3 10h10a6 6 0 0 1 6 6v1"/>',
      reset: '<path d="M4 9a8 8 0 1 1 .5 7"/><path d="M4 4v5h5"/>',
      book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 19.5V4.5M8 7h8M8 11h6"/>',
      star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1.1 6.1L12 17l-5.5 2.9 1.1-6.1-4.4-4.3 6.1-.9z"/>',
      terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M13 15h4"/>',
      heart: '<path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2z"/>',
    };

    function Icon(props: { name: string; size?: number; className?: string; weight?: number }) {
      return h("svg", {
        className: "skh-svg" + (props.className ? " " + props.className : ""),
        width: props.size || 16,
        height: props.size || 16,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: props.weight || 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
        dangerouslySetInnerHTML: { __html: ICONS[props.name] || ICONS.box },
      });
    }

    const PALETTE = [
      { color: "#4F6EF7", soft: "rgba(79,110,247,.12)" },
      { color: "#0D9F96", soft: "rgba(13,159,150,.12)" },
      { color: "#D98A0B", soft: "rgba(217,138,11,.14)" },
      { color: "#DB4A8E", soft: "rgba(219,74,142,.12)" },
      { color: "#8A63E8", soft: "rgba(138,99,232,.13)" },
      { color: "#16A36A", soft: "rgba(22,163,106,.12)" },
      { color: "#EA6A2C", soft: "rgba(234,106,44,.13)" },
      { color: "#0C9DC2", soft: "rgba(12,157,194,.12)" },
      { color: "#D94B5C", soft: "rgba(217,75,92,.12)" },
      { color: "#5C6BD9", soft: "rgba(92,107,217,.12)" },
      { color: "#70A11C", soft: "rgba(112,161,28,.13)" },
    ];

    function toneFor(catalog: Catalog | null | undefined, categoryId: string): Tone {
      const cats = catalog && Array.isArray(catalog.categories) ? catalog.categories : [];
      const index = cats.findIndex((item) => item.id === categoryId);
      return PALETTE[(index < 0 ? 9 : index) % PALETTE.length];
    }

    function Portal(props: { children?: React.ReactNode }) {
      if (typeof document === "undefined") return props.children;
      if (ReactDOM && typeof ReactDOM.createPortal === "function") return ReactDOM.createPortal(props.children, document.body);
      return props.children;
    }

    function Toast() {
      if (!G.toast) return null;
      const error = G.toast.type === "error";
      return h("div", { className: "skh-toast" + (error ? " is-error" : ""), role: "status", "aria-live": "polite" },
        h(Icon, { name: error ? "alert" : "check", size: 15 }),
        h("span", null, G.toast.message));
    }

    // ---------- 输入工具栏入口 ----------
    function EntryButton() {
      useStore();
      useEffect(() => {
        if (!G.catalog && !G.loading) reloadCatalog();
      }, []);
      const count = G.catalog && G.catalog.stats ? G.catalog.stats.visible : 0;
      return h("button", {
        type: "button",
        className: "skh-entry" + (G.picker ? " is-open" : ""),
        "data-dsh-skill-hub-entry": "",
        title: "打开技能中心：按场景找技能，一键插入调用命令",
        "aria-haspopup": "dialog",
        "aria-expanded": G.picker ? "true" : "false",
        onClick: (event: any) => {
          event.preventDefault();
          event.stopPropagation();
          if (G.picker) closePicker(); else openPicker();
        },
      },
        h(Icon, { name: "hub", size: 15, weight: 1.9 }),
        h("span", null, "技能"),
        count > 0 ? h("span", { className: "skh-entry-count" }, count) : null);
    }

    // ---------- 技能浏览面板 ----------
    // ---------- 浏览面板 ----------
    const KIND_TAGS: Record<SkillKind, SkillTagInfo> = {
      poteto: { id: "poteto", label: "土豆工作法", color: "#7558e8", soft: "rgba(117,88,232,.11)" },
      builtin: { id: "builtin", label: "DSH 自带", color: "#2563c9", soft: "rgba(37,99,201,.1)" },
      installed: { id: "installed", label: "已装扩展", color: "#0f8a72", soft: "rgba(15,138,114,.1)" },
    };
    const KIND_TAG_ORDER: SkillKind[] = ["poteto", "builtin", "installed"];
    function isKindTag(value: string): value is SkillKind { return value === "poteto" || value === "builtin" || value === "installed"; }

    function browseModel(catalog: Catalog | null | undefined, state: HubStateView): BrowseModel {
      const categories = catalog ? catalog.categories : [];
      const visible = catalog ? catalog.skills.filter((skill) => !skill.hidden) : [];
      const needle = String(state.query || "").trim().toLowerCase();
      const activeId = state.activeCat !== "all" && categories.some((c) => c.id === state.activeCat) ? state.activeCat : "all";
      const activeTag: SkillKind | "all" = state.activeTag !== "all" && isKindTag(state.activeTag) ? state.activeTag : "all";
      const scoped = visible.filter((skill) => {
        if (activeId !== "all" && skill.categoryId !== activeId) return false;
        if (!needle) return true;
        return [skill.title, skill.name, skill.summary, skill.scenario].some((text) => String(text || "").toLowerCase().includes(needle));
      });
      const tags = KIND_TAG_ORDER.map((id) => ({
        ...KIND_TAGS[id],
        count: scoped.filter((skill) => skill.kind === id).length,
        total: visible.filter((skill) => skill.kind === id).length,
      })).filter((tag) => tag.total > 0);
      const matches = activeTag === "all" ? scoped : scoped.filter((skill) => skill.kind === activeTag);
      const activeTagInfo = activeTag === "all" ? null : KIND_TAGS[activeTag];
      const filterNotes: string[] = [];
      if (needle) filterNotes.push(`关键词「${String(state.query).trim()}」`);
      if (activeTagInfo) filterNotes.push(`标签「${activeTagInfo.label}」`);
      const groups = categories.map((category) => ({
        category,
        items: matches.filter((skill) => skill.categoryId === category.id).sort((a, b) => (b.usageCount - a.usageCount) || String(a.title).localeCompare(String(b.title), "zh-CN")),
      })).filter((group) => group.items.length > 0 && (activeId === "all" || group.category.id === activeId));
      const activeCategory = activeId === "all" ? null : categories.find((c) => c.id === activeId) ?? null;
      const activeTone = activeCategory ? toneFor(catalog, activeCategory.id) : { color: "#4F6EF7", soft: "rgba(79,110,247,.12)" };
      return { categories, visible, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible: visible.length };
    }

    function useAnchoredPosition(active: boolean): PanelPosition | null {
      const [pos, setPos] = useState<PanelPosition | null>(null);
      useLayoutEffect(() => {
        if (!active) { setPos(null); return undefined; }
        let frame: number | null = null;
        const compute = () => {
          try {
            const entry = document.querySelector("[data-dsh-skill-hub-entry]");
            if (!entry) { setPos({ left: 16, bottom: 16, width: 880, height: 620 }); return; }
            const rect = entry.getBoundingClientRect();
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const width = Math.min(900, vw - 16);
            const height = Math.min(640, vh - 24);
            let left = rect.left;
            left = Math.max(8, Math.min(left, vw - width - 8));
            let bottom = vh - rect.top + 10;
            bottom = Math.max(8, Math.min(bottom, vh - height - 8));
            setPos({ left, bottom, width, height });
          } catch (_) {
            setPos({ left: 16, bottom: 16, width: 880, height: 620 });
          }
        };
        compute();
        const schedule = () => { if (frame === null) frame = requestAnimationFrame(() => { frame = null; compute(); }); };
        window.addEventListener("resize", schedule);
        window.addEventListener("scroll", schedule, true);
        return () => {
          window.removeEventListener("resize", schedule);
          window.removeEventListener("scroll", schedule, true);
          if (frame !== null) cancelAnimationFrame(frame);
        };
      }, [active]);
      return pos;
    }

    function PickerPortal(props: any) {
      const g = useStore();
      let liveDraft = "";
      try {
        if (typeof props.useInput === "function") liveDraft = props.useInput((state: any) => state && typeof state.draft === "string" ? state.draft : "");
      } catch (_) { liveDraft = G.draft || ""; }
      G.draft = typeof liveDraft === "string" ? liveDraft : "";
      let sessionState: any = null;
      try {
        if (typeof props.useSession === "function") sessionState = props.useSession((state: any) => state || null);
      } catch (_) { sessionState = null; }
      if (props.inputActions) G.composerActions = props.inputActions;
      const meta = sessionState && sessionState.meta && typeof sessionState.meta === "object" ? sessionState.meta : {};
      const sessionHeader = sessionState && sessionState.header && typeof sessionState.header === "object" ? sessionState.header : {};
      const workspace = sessionState && sessionState.workspace && typeof sessionState.workspace === "object" ? sessionState.workspace : {};
      const cwd = [props.cwd, props.workspaceRoot, workspace.root, workspace.path, sessionState && sessionState.cwd, meta.cwd, sessionHeader.cwd].find((value) => typeof value === "string" && value) || null;
      useEffect(() => {
        if (typeof cwd === "string" && cwd && cwd !== G.cwd) { G.cwd = cwd; reloadCatalog({ force: true }); }
      }, [cwd]);
      useEffect(() => {
        if (!props.inputActions) return;
        G.composerActions = props.inputActions;
      }, [props.inputActions]);
      const open = g.picker;
      const pos = useAnchoredPosition(open);
      useEffect(() => {
        if (!open) return undefined;
        const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); closePicker(); } };
        const onDown = (event: MouseEvent) => {
          const target = event.target as Element | null;
          if (target && target.closest && (target.closest("[data-dsh-skill-hub-picker]") || target.closest("[data-dsh-skill-hub-entry]"))) return;
          closePicker();
        };
        document.addEventListener("keydown", onKey, true);
        document.addEventListener("pointerdown", onDown, true);
        return () => {
          document.removeEventListener("keydown", onKey, true);
          document.removeEventListener("pointerdown", onDown, true);
        };
      }, [open]);
      if (!open) return null;

      const catalog = g.catalog;
      const { categories, visible, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible } = browseModel(catalog, g);

      const header = h("div", { className: "skh-p-head" },
        h("div", { className: "skh-brand" },
          h("span", { className: "skh-brandmark" }, h(Icon, { name: "hub", size: 20, weight: 2 })),
          h("span", { className: "skh-brand-text" }, h("strong", null, "技能中心"), h("small", null, "按场景找技能，一句话开始干活"))),
        h("label", { className: "skh-search" },
          h(Icon, { name: "search", size: 16 }),
          h("input", {
            type: "text", value: g.query, autoFocus: true, spellCheck: false,
            placeholder: "搜一搜：调视频、查根因、写文档、做图表…",
            "aria-label": "搜索技能",
            onChange: (event: any) => { G.query = (event.target as HTMLInputElement).value; emit(); },
          }),
          g.query ? h("button", { type: "button", className: "skh-search-clear", "aria-label": "清空搜索", onClick: () => { G.query = ""; emit(); } }, h(Icon, { name: "x", size: 13 })) : null),
        h("button", { type: "button", className: "skh-btn skh-manage-entry", onClick: openManager, title: "管理技能的名称、场景分类、用途解释与显示状态" },
          h(Icon, { name: "sliders", size: 15 }), h("span", null, "管理技能")),
        h("button", { type: "button", className: "skh-iconbtn skh-picker-close", "aria-label": "关闭技能中心", onClick: closePicker }, h(Icon, { name: "x", size: 17 })));

      let tagbar: any = null;
      if (catalog) {
        const tagButtons: any[] = [
          h("button", {
            type: "button", className: "skh-filterchip" + (activeTag === "all" ? " is-active" : ""), "aria-pressed": activeTag === "all",
            onClick: () => { G.activeTag = "all"; emit(); },
          }, h("span", { className: "skh-tagdot" }), h("span", null, "全部"), h("span", { className: "skh-filterchip-count" }, scoped.length)),
        ];
        for (const tag of tags) {
          tagButtons.push(h("button", {
            key: tag.id, type: "button", "aria-pressed": activeTag === tag.id,
            className: "skh-filterchip" + (activeTag === tag.id ? " is-active" : ""),
            style: { "--skh-tag-color": tag.color, "--skh-tag-soft": tag.soft },
            title: `只看「${tag.label}」标签${tag.count === 0 && tag.total > 0 ? "（当前筛选下没有结果）" : ""}`,
            onClick: () => { G.activeTag = activeTag === tag.id ? "all" : tag.id; emit(); },
          }, h("span", { className: "skh-tagdot" }), h("span", null, tag.label), h("span", { className: "skh-filterchip-count" }, tag.count)));
        }
        if (activeTag !== "all" || needle || activeId !== "all") {
          tagButtons.push(h("button", {
            type: "button", className: "skh-filterclear",
            onClick: () => { G.query = ""; G.activeCat = "all"; G.activeTag = "all"; emit(); },
          }, "清空筛选"));
        }
        tagbar = h("div", { className: "skh-tagbar", role: "group", "aria-label": "按标签筛选技能" },
          h("span", { className: "skh-tagbar-label" }, "标签筛选"),
          h("div", { className: "skh-tagfilters" }, tagButtons));
      }

      let body: any;
      if (!catalog && g.loading) {
        body = h("div", { className: "skh-center skh-loading" },
          h("div", { className: "skh-spinner" }),
          h("strong", null, "正在整理技能…"),
          h("span", null, "从 DSH 读取当前已加载的全部技能"));
      } else if (!catalog && g.error) {
        body = h("div", { className: "skh-center skh-error" },
          h("span", { className: "skh-error-icon" }, h(Icon, { name: "alert", size: 26 })),
          h("strong", null, "暂时读不到技能列表"),
          h("span", null, g.error),
          h("button", { type: "button", className: "skh-btn skh-btn-primary", onClick: () => reloadCatalog({ force: true }) }, h(Icon, { name: "refresh", size: 15 }), "重新加载"));
      } else {
        const aside = h("aside", { className: "skh-p-aside" },
          h("div", { className: "skh-side-label" }, "按使用场景浏览"),
          h("button", {
            type: "button", className: "skh-catbtn" + (activeId === "all" ? " is-active" : ""),
            style: { "--skh-cat": "#4F6EF7", "--skh-cat-soft": "rgba(79,110,247,.12)" },
            onClick: () => { G.activeCat = "all"; emit(); },
          },
            h("span", { className: "skh-catbtn-icon" }, h(Icon, { name: "layers", size: 16 })),
            h("span", { className: "skh-catbtn-name" }, "全部技能"),
            h("span", { className: "skh-catbtn-count" }, totalVisible)),
          categories.filter((category) => category.visibleCount > 0).map((category) => {
            const tone = toneFor(catalog, category.id);
            return h("button", {
              key: category.id, type: "button", className: "skh-catbtn" + (activeId === category.id ? " is-active" : ""),
              style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft },
              onClick: () => { G.activeCat = category.id; emit(); },
            },
              h("span", { className: "skh-catbtn-icon" }, h(Icon, { name: category.icon, size: 16 })),
              h("span", { className: "skh-catbtn-name" }, category.name),
              h("span", { className: "skh-catbtn-count" }, category.visibleCount));
          }),
          h("div", { className: "skh-aside-tip" },
            h("span", { className: "skh-aside-tip-icon" }, h(Icon, { name: "mouse", size: 16 })),
            h("span", null, "点一下卡片，把 ", h("code", null, "/命令"), " 插到输入框光标处，再补上你的任务就行。")));

        const mainHead = h("div", { className: "skh-main-head" },
          activeCategory
            ? h("span", { className: "skh-main-titlewrap" },
                h("span", { className: "skh-main-icon", style: { color: activeTone.color, background: activeTone.soft } }, h(Icon, { name: activeCategory.icon, size: 19 })),
                h("span", null, h("strong", null, activeCategory.name), h("small", null, filterNotes.length ? filterNotes.join(" · ") : (activeCategory.description || "这个场景下的技能"))))
            : h("span", { className: "skh-main-titlewrap" },
                h("span", { className: "skh-main-icon skh-main-icon-all" }, h(Icon, { name: "hub", size: 19 })),
                h("span", null, h("strong", null, filterNotes.length ? `找到 ${matches.length} 个相关技能` : "全部技能，按场景排好"), h("small", null, filterNotes.length ? filterNotes.join(" · ") : "选一个最贴近眼下任务的，不用记命令名"))),
          h("span", { className: "skh-main-meta" }, g.loading ? "正在刷新…" : `${matches.length} 个可用`));

        let content;
        if (!matches.length) {
          content = h("div", { className: "skh-center skh-empty" },
            h("span", { className: "skh-empty-art" }, h(Icon, { name: "search", size: 28 })),
            h("strong", null, filterNotes.length ? "没有同时符合这些条件的技能" : (activeId !== "all" ? "这个场景暂时还没有可见技能" : "没有找到匹配的技能")),
            h("span", null, filterNotes.length ? "可以换一个标签、场景或关键词，也可以一键清空筛选重新看。" : "可以去管理页看看这个分类，或把隐藏的技能重新显示出来。"),
            h("button", { type: "button", className: "skh-btn", onClick: () => { G.query = ""; G.activeCat = "all"; G.activeTag = "all"; emit(); } }, h(Icon, { name: "refresh", size: 15 }), "清空筛选"));
        } else if (!catalog) {
          content = h("div", { className: "skh-center skh-loading" }, h("div", { className: "skh-spinner" }), h("strong", null, "正在刷新技能…"));
        } else {
          content = groups.map((group) => {
            const tone = toneFor(catalog, group.category.id);
            return h("section", { key: group.category.id, className: "skh-group" },
              h("div", { className: "skh-group-head" },
                h("span", { className: "skh-group-dot", style: { background: tone.color } }),
                h("strong", null, group.category.name),
                h("span", { className: "skh-group-count" }, group.items.length),
                group.category.description ? h("small", null, group.category.description) : null),
              h("div", { className: "skh-cards" }, group.items.map((skill) => h(SkillCard, { key: skill.name, skill, category: group.category, tone, onPick: () => chooseSkill(skill) }))));
          });
        }
        body = h("div", { className: "skh-p-body" }, aside, h("main", { className: "skh-p-main" }, mainHead, h("div", { className: "skh-p-scroll" }, content, h(Toast, null))));
      }

      const panel = h("div", {
        className: "skh-root skh-picker", role: "dialog", "aria-label": "技能中心", "data-dsh-skill-hub-picker": "",
        style: pos ? { left: pos.left, bottom: pos.bottom, width: pos.width, height: pos.height } : { left: 16, bottom: 16, width: 880, height: 620, visibility: "hidden" },
      }, h("Toast", null), header, tagbar, catalog ? body : h("div", { className: "skh-p-onlybody" }, body));
      return h(Portal, null, panel);
    }

    function scenarioParts(skill: Pick<SkillView, "scenario">): { intro: string; example: string } {
      const lines = String(skill.scenario || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      const example = lines.slice(1).join(" ").replace(/^例[：:]\s*/, "");
      return { intro: lines[0] || "", example };
    }

    function SkillCard(props: SkillCardProps) {
      const skill = props.skill;
      const category = props.category;
      const tone = props.tone;
      const disabled = skill.userInvocable === false;
      const kindTag = KIND_TAGS[skill.kind] || KIND_TAGS.installed;
      const { intro, example } = scenarioParts(skill);
      return h("button", {
        type: "button", className: "skh-card", disabled,
        style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft },
        title: disabled ? "这个技能仅供代理内部调用" : `点击插入 ${skill.command}`,
        "aria-label": `${skill.title}，${skill.command}，${String(skill.summary || "").replace(/[。！？.!?]+$/, "")}` + (example ? `。提示词例子：${example}` : ""),
        onClick: props.onPick,
      },
        h("span", { className: "skh-card-icon" }, h(Icon, { name: category.icon || "box", size: 19 })),
        h("span", { className: "skh-card-body" },
          h("span", { className: "skh-card-top" },
            h("strong", { className: "skh-card-title" }, skill.title),
            h("code", { className: "skh-card-cmd" }, skill.command),
            h("span", { className: "skh-tag", style: { "--skh-tag-color": kindTag.color, "--skh-tag-soft": kindTag.soft } }, kindTag.label),
            skill.usageCount > 0 ? h("span", { className: "skh-usage" }, h(Icon, { name: "clock", size: 11 }), `用过 ${skill.usageCount} 次`) : null),
          h("span", { className: "skh-card-summary" }, skill.summary),
          h("span", { className: "skh-card-scenario" },
            h("span", { className: "skh-scenario-label" }, "最佳场景"),
            h("span", { className: "skh-scenario-text" }, intro)),
          example ? h("span", { className: "skh-card-example" },
            h("span", { className: "skh-example-label" }, "提示词例子"),
            h("span", { className: "skh-example-text" }, `“${example}”`)) : null),
        h("span", { className: "skh-card-action" }, disabled ? "仅内部" : h(React.Fragment, null, h("span", null, "插入"), h(Icon, { name: "corner", size: 14 }))));
    }

    // ---------- 管理页：技能清单 ----------
    function snapshot(skill: SkillView | null | undefined): SkillDraft {
      return skill ? { title: skill.title, summary: skill.summary, scenario: skill.scenario, categoryId: skill.categoryId, hidden: !!skill.hidden } : { title: "", summary: "", scenario: "", categoryId: "other", hidden: false };
    }

    function SkillsAdmin(props: { catalog: Catalog }) {
      const catalog = props.catalog;
      const first = catalog.skills.find((skill) => !skill.hidden) || catalog.skills[0] || null;
      const [selectedName, setSelectedName] = useState(first ? first.name : "");
      const [listQuery, setListQuery] = useState("");
      const [draft, setDraft] = useState(snapshot(first));
      const [saving, setSaving] = useState(false);
      const [confirmReset, setConfirmReset] = useState(false);
      const sel = catalog.skills.find((skill) => skill.name === selectedName) || first;
      const key = sel ? [sel.name, sel.title, sel.summary, sel.scenario, sel.categoryId, sel.hidden ? "1" : "0"].join("\u0001") : "";
      useEffect(() => {
        setDraft(snapshot(sel));
        setConfirmReset(false);
      }, [key]);

      if (!sel) return h("div", { className: "skh-center skh-empty" }, h(Icon, { name: "box", size: 28 }), h("strong", null, "还没有发现可管理的技能"), h("span", null, "请确认 DSH 的技能目录里已经加载了技能，然后重新打开这里。"));

      const needle = listQuery.trim().toLowerCase();
      const listed = catalog.skills.filter((skill) => !needle || [skill.title, skill.name, skill.summary, skill.scenario].some((text) => String(text || "").toLowerCase().includes(needle)));
      const dirtyKeys: string[] = [];
      if ((draft.title || "").trim() !== sel.title) dirtyKeys.push("title");
      if ((draft.summary || "").trim() !== sel.summary) dirtyKeys.push("summary");
      if ((draft.scenario || "").trim() !== sel.scenario) dirtyKeys.push("scenario");
      if (draft.categoryId !== sel.categoryId) dirtyKeys.push("categoryId");
      if (!!draft.hidden !== !!sel.hidden) dirtyKeys.push("hidden");
      const dirty = dirtyKeys.length > 0;
      const selTone = toneFor(catalog, sel.categoryId);
      const selCategory = catalog.categories.find((category) => category.id === sel.categoryId) || catalog.categories[catalog.categories.length - 1];

      const change = (field: keyof SkillDraft, value: string | boolean) => setDraft((previous) => ({ ...previous, [field]: value }));

      async function save() {
        if (!dirty || saving) return;
        const patch: Record<string, unknown> = {};
        for (const field of ["title", "summary", "scenario"] as const) {
          const next = String(draft[field] || "").trim();
          if (next !== sel[field]) patch[field] = next;
        }
        if (draft.categoryId !== sel.categoryId) patch.categoryId = draft.categoryId;
        if (!!draft.hidden !== !!sel.hidden) patch.hidden = !!draft.hidden;
        setSaving(true);
        setConfirmReset(false);
        try {
          await api("/skill/update", { name: sel.name, patch });
          await reloadCatalog({ force: true });
          notify("已保存，新的说明会立即出现在技能面板里。");
        } catch (err) {
          notify(err instanceof Error ? err.message : "保存失败", "error");
        } finally {
          setSaving(false);
        }
      }

      async function resetSkill() {
        if (!confirmReset) { setConfirmReset(true); return; }
        setSaving(true);
        try {
          await api("/skill/reset", { name: sel.name });
          await reloadCatalog({ force: true });
          notify("已恢复这个技能的默认名称、说明与分类。");
        } catch (err) {
          notify(err instanceof Error ? err.message : "恢复失败", "error");
        } finally {
          setSaving(false);
          setConfirmReset(false);
        }
      }

      const list = h("div", { className: "skh-m-list" },
        h("div", { className: "skh-list-head" },
          h("label", { className: "skh-search skh-search-small" },
            h(Icon, { name: "search", size: 15 }),
            h("input", { type: "text", value: listQuery, placeholder: "搜索要管理的技能…", "aria-label": "搜索要管理的技能", onChange: (event: any) => setListQuery((event.target as HTMLInputElement).value) }),
            listQuery ? h("button", { type: "button", className: "skh-search-clear", "aria-label": "清空列表搜索", onClick: () => setListQuery("") }, h(Icon, { name: "x", size: 12 })) : null),
          h("div", { className: "skh-list-meta" }, `共 ${listed.length} 个技能` + (listed.length !== catalog.skills.length ? `（全部 ${catalog.skills.length}）` : ""))),
        h("div", { className: "skh-listscroll" },
          listed.length === 0 ? h("div", { className: "skh-list-empty" }, "没有匹配的技能，换个关键词试试。") : listed.map((skill) => {
            const active = skill.name === sel.name;
            const tone = toneFor(catalog, skill.categoryId);
            return h("button", {
              key: skill.name, type: "button", className: "skh-listitem" + (active ? " is-active" : ""),
              style: { "--skh-cat": tone.color },
              onClick: () => { setSelectedName(skill.name); setConfirmReset(false); },
            },
              h("span", { className: "skh-listitem-dot", style: { background: tone.color } }),
              h("span", { className: "skh-listitem-text" }, h("strong", null, skill.title), h("code", null, skill.command)),
              skill.customized ? h("span", { className: "skh-minidot", title: "已自定义" }) : null,
              skill.hidden ? h("span", { className: "skh-hiddenmark", title: "已从技能面板隐藏" }, h(Icon, { name: "off", size: 14 })) : null,
              skill.usageCount > 0 ? h("span", { className: "skh-listitem-usage", title: `已使用 ${skill.usageCount} 次` }, skill.usageCount) : null);
          })));

      const editor = h("div", { className: "skh-editor" },
        h("div", { className: "skh-ed-head" },
          h("span", { className: "skh-ed-icon", style: { color: selTone.color, background: selTone.soft } }, h(Icon, { name: selCategory.icon || "box", size: 23 })),
          h("span", { className: "skh-ed-title" },
            h("span", { className: "skh-ed-titleline" }, h("strong", null, sel.title), h("code", null, sel.command), sel.customized ? h("span", { className: "skh-badge-custom" }, "已自定义") : null),
            h("span", { className: "skh-ed-sub" }, `${selCategory.name} · ${sel.kind === "poteto" ? "土豆工作法扩展" : sel.kind === "builtin" ? "DSH 内置说明" : "新加载的技能"}` + (sel.usageCount > 0 ? ` · 已插入 ${sel.usageCount} 次` : ""))),
          sel.kind === "poteto" ? h("span", { className: "skh-ed-watermark" }, h(Icon, { name: "star", size: 15 }), "中文扩展") : null),
        h("div", { className: "skh-form" },
          h("label", { className: "skh-field" },
            h("span", { className: "skh-field-label" }, h("strong", null, "显示名称"), h("small", null, "在列表里一眼认出的短标题，留空恢复默认")),
            h("input", { type: "text", value: draft.title, maxLength: 80, placeholder: `默认：${sel.defaults.title}`, onChange: (event: any) => change("title", (event.target as HTMLInputElement).value) })),
          h("div", { className: "skh-form-row" },
            h("label", { className: "skh-field skh-field-grow" },
              h("span", { className: "skh-field-label" }, h("strong", null, "使用场景分类"), h("small", null, "决定它出现在面板的哪个分组")),
              h("select", { value: draft.categoryId, onChange: (event: any) => change("categoryId", (event.target as HTMLInputElement).value) }, catalog.categories.map((category) => h("option", { key: category.id, value: category.id }, `${category.name}（${category.count}）`)))),
            h("div", { className: "skh-field skh-field-switch" },
              h("span", { className: "skh-field-label" }, h("strong", null, "在技能面板显示"), h("small", null, draft.hidden ? "当前已隐藏，只能在这里看到" : "当前可见，会出现在浏览面板")),
              h("button", {
                type: "button", role: "switch", "aria-checked": draft.hidden ? "false" : "true", "aria-label": "在技能面板显示",
                className: "skh-switch" + (draft.hidden ? "" : " is-on"),
                onClick: () => change("hidden", !draft.hidden),
              }, h("span", { className: "skh-switch-knob" })))),
          h("label", { className: "skh-field" },
            h("span", { className: "skh-field-label" }, h("strong", null, "给用户看的解释"), h("small", null, "一两句话说明它能帮你做什么，避免术语堆砌")),
            h("textarea", { rows: 3, value: draft.summary, maxLength: 600, placeholder: `默认：${sel.defaults.summary}`, onChange: (event: any) => change("summary", (event.target as HTMLInputElement).value) })),
          h("label", { className: "skh-field" },
            h("span", { className: "skh-field-label" }, h("strong", null, "最佳场景与提示词例子"), h("small", null, "第一行写调用命令，换行后写用户可直接改用的提示词例子")),
            h("textarea", { rows: 3, value: draft.scenario, maxLength: 500, placeholder: `默认：${sel.defaults.scenario}`, onChange: (event: any) => change("scenario", (event.target as HTMLInputElement).value) }))),
        h("div", { className: "skh-ed-foot" },
          h("div", { className: "skh-ed-foot-left" },
            h("button", { type: "button", className: "skh-btn", disabled: !dirty || saving, onClick: () => setDraft(snapshot(sel)) }, h(Icon, { name: "undo", size: 15 }), "撤销修改"),
            h("button", { type: "button", className: "skh-btn skh-btn-quiet" + (confirmReset ? " is-danger" : ""), disabled: (!sel.customized && !confirmReset) || saving, onClick: resetSkill }, h(Icon, { name: "reset", size: 15 }), confirmReset ? "再点一次确认恢复" : "恢复默认")),
          h("div", { className: "skh-ed-foot-right" },
            h("button", { type: "button", className: "skh-btn", disabled: sel.userInvocable === false, title: sel.userInvocable === false ? "仅供代理内部调用" : "保存并回到输入框使用这个技能", onClick: () => chooseSkill(sel) }, h(Icon, { name: "corner", size: 15 }), "插入到输入框"),
            h("button", { type: "button", className: "skh-btn skh-btn-primary", disabled: !dirty || saving, onClick: save }, saving ? h("span", { className: "skh-btn-spinner" }) : h(Icon, { name: "check", size: 15, weight: 2.1 }), saving ? "正在保存…" : "保存修改"))),
        dirty ? h("div", { className: "skh-dirtyhint" }, "有未保存的修改；保存后会立即写入技能中心，不需要重启。") : null);

      return h("div", { className: "skh-m-skills" }, list, editor);
    }

    // ---------- 管理页：场景分类 ----------
    const CATEGORY_ICON_CHOICES = ["layers", "compass", "sparkles", "code", "shield", "message", "palette", "play", "file", "book", "plug", "terminal", "heart", "star", "box"];

    function CategoryRow(props: CategoryRowProps) {
      const cat = props.category;
      const [editName, setEditName] = useState(cat.name);
      const [editDesc, setEditDesc] = useState(cat.description || "");
      const [saving, setSaving] = useState(false);
      const [confirming, setConfirming] = useState(false);
      useEffect(() => { setEditName(cat.name); setEditDesc(cat.description || ""); }, [cat.name, cat.description]);
      const dirty = editName.trim() !== cat.name || editDesc.trim() !== (cat.description || "");
      const isFallback = cat.id === "other";
      async function save() {
        if (!editName.trim()) { notify("分类名称不能为空。", "error"); return; }
        setSaving(true);
        try {
          await api("/category/upsert", { category: { id: cat.id, name: editName, description: editDesc } });
          await reloadCatalog({ force: true });
          notify(`已保存场景「${editName.trim()}」。`);
        } catch (err) { notify(err instanceof Error ? err.message : "保存分类失败", "error"); } finally { setSaving(false); }
      }
      async function remove() {
        if (isFallback) return;
        if (!confirming) { setConfirming(true); return; }
        setSaving(true);
        try {
          await api("/category/delete", { id: cat.id });
          await reloadCatalog({ force: true });
          notify(cat.count > 0 ? `已删除场景，原来的 ${cat.count} 个技能已归入「其他技能」。` : "已删除这个空场景。");
        } catch (err) { notify(err instanceof Error ? err.message : "删除分类失败", "error"); setConfirming(false); setSaving(false); }
      }
      return h("div", { className: "skh-catcard" + (dirty ? " is-dirty" : ""), style: { "--skh-cat": props.tone.color, "--skh-cat-soft": props.tone.soft } },
        h("div", { className: "skh-catcard-head" },
          h("span", { className: "skh-catcard-icon" }, h(Icon, { name: cat.icon || "layers", size: 20 })),
          h("span", { className: "skh-catcard-title" },
            isFallback ? h("strong", null, editName || cat.name) : h("input", { type: "text", value: editName, maxLength: 30, "aria-label": "分类名称", placeholder: "分类名称", onChange: (event: any) => setEditName((event.target as HTMLInputElement).value) }),
            h("small", null, `${cat.count} 个技能` + (cat.visibleCount !== cat.count ? `，其中 ${cat.visibleCount} 个可见` : isFallback ? " · 兜底分类不可删除" : ""))),
          h("div", { className: "skh-catcard-order" },
            h("button", { type: "button", className: "skh-iconbtn skh-iconbtn-small", title: "上移", "aria-label": "上移分类", disabled: props.index === 0 || props.busy, onClick: () => props.onMove(-1) }, h(Icon, { name: "up", size: 15 })),
            h("button", { type: "button", className: "skh-iconbtn skh-iconbtn-small", title: "下移", "aria-label": "下移分类", disabled: props.index === props.total - 1 || props.busy, onClick: () => props.onMove(1) }, h(Icon, { name: "down", size: 15 })))),
        h("textarea", { className: "skh-catcard-desc", rows: 2, value: editDesc, maxLength: 160, placeholder: "写一句这个场景适合处理什么…", "aria-label": "分类说明", onChange: (event: any) => setEditDesc((event.target as HTMLInputElement).value) }),
        h("div", { className: "skh-catcard-actions" },
          h("button", { type: "button", className: "skh-btn skh-btn-small skh-btn-quiet" + (confirming ? " is-danger" : ""), disabled: isFallback || saving || props.busy, title: isFallback ? "“其他技能”是兜底分类，不能删除" : "删除分类", onClick: remove }, h(Icon, { name: "trash", size: 14 }), confirming ? (cat.count > 0 ? `确认删除？${cat.count} 个技能移到其他` : "再点一次确认删除") : "删除"),
          h("span", { className: "skh-flexspacer" }),
          dirty ? h(React.Fragment, null,
            h("button", { type: "button", className: "skh-btn skh-btn-small", disabled: saving, onClick: () => { setEditName(cat.name); setEditDesc(cat.description || ""); setConfirming(false); } }, "撤销"),
            h("button", { type: "button", className: "skh-btn skh-btn-small skh-btn-primary", disabled: saving, onClick: save }, saving ? "保存中…" : "保存")) : h("span", { className: "skh-catcard-saved" }, h(Icon, { name: "check", size: 13 }), "已同步")));
    }

    function CategoriesAdmin(props: { catalog: Catalog }) {
      const catalog = props.catalog;
      const [adding, setAdding] = useState(false);
      const [newName, setNewName] = useState("");
      const [newDesc, setNewDesc] = useState("");
      const [newIcon, setNewIcon] = useState("layers");
      const [busy, setBusy] = useState(false);
      const tone = adding ? PALETTE[catalog.categories.length % PALETTE.length] : null;

      async function move(id: string, delta: number) {
        const ids = catalog.categories.map((category) => category.id);
        const from = ids.indexOf(id);
        const to = from + delta;
        if (from < 0 || to < 0 || to >= ids.length) return;
        [ids[from], ids[to]] = [ids[to], ids[from]];
        setBusy(true);
        try {
          await api("/category/reorder", { ids });
          await reloadCatalog({ force: true });
          notify("已调整场景的浏览顺序。");
        } catch (err) { notify(err instanceof Error ? err.message : "调整顺序失败", "error"); } finally { setBusy(false); }
      }

      async function create() {
        if (!newName.trim()) { notify("先给新场景起个名字。", "error"); return; }
        setBusy(true);
        try {
          await api("/category/upsert", { category: { name: newName, description: newDesc, icon: newIcon } });
          await reloadCatalog({ force: true });
          notify(`新场景「${newName.trim()}」已创建，现在可以把技能归到这里。`);
          setNewName(""); setNewDesc(""); setNewIcon("layers"); setAdding(false);
        } catch (err) { notify(err instanceof Error ? err.message : "创建场景失败", "error"); } finally { setBusy(false); }
      }

      const creator = tone ? h("div", { className: "skh-newcat", style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft } },
        h("div", { className: "skh-newcat-head" },
          h("span", { className: "skh-catcard-icon" }, h(Icon, { name: newIcon, size: 20 })),
          h("strong", null, "新建使用场景"),
          h("span", { className: "skh-flexspacer" }),
          h("button", { type: "button", className: "skh-iconbtn skh-iconbtn-small", "aria-label": "取消新建场景", disabled: busy, onClick: () => setAdding(false) }, h(Icon, { name: "x", size: 15 }))),
        h("div", { className: "skh-newcat-fields" },
          h("label", { className: "skh-field skh-field-grow" }, h("span", { className: "skh-field-label" }, h("strong", null, "场景名称"), h("small", null, "最好是一个动作或时刻，而不是抽象名词")),
            h("input", { type: "text", value: newName, maxLength: 30, autoFocus: true, placeholder: "例如：数据分析、上线前检查、客户沟通", onChange: (event: any) => setNewName((event.target as HTMLInputElement).value) })),
          h("label", { className: "skh-field skh-field-grow" }, h("span", { className: "skh-field-label" }, h("strong", null, "一句话说明"), h("small", null, "告诉用户这个分组适合处理什么")),
            h("input", { type: "text", value: newDesc, maxLength: 160, placeholder: "例如：读数据、找规律、做图表和交付结论。", onChange: (event: any) => setNewDesc((event.target as HTMLInputElement).value) }))),
        h("div", { className: "skh-iconpick" }, h("span", { className: "skh-iconpick-label" }, "选个图标"),
          CATEGORY_ICON_CHOICES.map((icon) => h("button", { key: icon, type: "button", className: "skh-iconchoice" + (newIcon === icon ? " is-active" : ""), "aria-label": `图标 ${icon}`, title: icon, onClick: () => setNewIcon(icon) }, h(Icon, { name: icon, size: 16 })))),
        h("div", { className: "skh-newcat-foot" },
          h("span", { className: "skh-newcat-hint" }, "新场景会出现在「其他技能」之前，可随时重命名、排序或删除。"),
          h("button", { type: "button", className: "skh-btn", disabled: busy, onClick: () => { setAdding(false); setNewName(""); setNewDesc(""); setNewIcon("layers"); } }, "取消"),
          h("button", { type: "button", className: "skh-btn skh-btn-primary", disabled: busy || !newName.trim(), onClick: create }, busy ? "正在创建…" : "创建场景"))) : null;

      const grid = h("div", { className: "skh-cat-grid" },
        catalog.categories.map((category, index) => h(CategoryRow, {
          key: category.id, category, index, total: catalog.categories.length,
          tone: PALETTE[index % PALETTE.length], busy, onMove: (delta) => move(category.id, delta),
        })));
      return h("div", { className: "skh-cat-admin" },
        h("div", { className: "skh-cat-toolbar" },
          h("span", { className: "skh-cat-toolbar-text" }, h("strong", null, "按使用场景组织技能"), h("small", null, "改名称和说明、调整顺序或删除分组都会立即生效；删除分组时，里面的技能不会丢失，会移到兜底分组。")),
          h("button", { type: "button", className: "skh-btn skh-btn-primary", disabled: busy, onClick: () => { setAdding(true); setNewName(""); setNewDesc(""); setNewIcon("layers"); } }, h(Icon, { name: "plus", size: 15, weight: 2.1 }), "新建场景")),
        h("div", { className: "skh-cat-scroll" }, creator, grid));
    }

    // ---------- 管理页外壳 ----------
    function ManagerPortal() {
      const g = useStore();
      const open = g.manager;
      useEffect(() => {
        if (!open) return undefined;
        const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); closeManager(); } };
        document.addEventListener("keydown", onKey, true);
        return () => document.removeEventListener("keydown", onKey, true);
      }, [open]);
      if (!open) return null;
      const catalog = g.catalog;
      const stats = catalog && catalog.stats ? catalog.stats : null;
      const head = h("div", { className: "skh-m-head" },
        h("span", { className: "skh-brand skh-brand-manager" },
          h("span", { className: "skh-brandmark" }, h(Icon, { name: "hub", size: 20, weight: 2 })),
          h("span", { className: "skh-brand-text" }, h("strong", null, "技能中心", h("span", { className: "skh-manager-pill" }, "管理")), h("small", null, "让每个技能都有清楚的名字、归处和用法"))),
        h("div", { className: "skh-m-tabs", role: "tablist", "aria-label": "管理内容" },
          h("button", { type: "button", role: "tab", "aria-selected": g.tab === "skills" ? "true" : "false", className: "skh-tab" + (g.tab === "skills" ? " is-active" : ""), onClick: () => { G.tab = "skills"; G.toast = null; emit(); } }, h(Icon, { name: "sliders", size: 15 }), "技能管理", stats ? h("span", null, stats.total) : null),
          h("button", { type: "button", role: "tab", "aria-selected": g.tab === "categories" ? "true" : "false", className: "skh-tab" + (g.tab === "categories" ? " is-active" : ""), onClick: () => { G.tab = "categories"; G.toast = null; emit(); } }, h(Icon, { name: "layers", size: 15 }), "场景分类", stats ? h("span", null, stats.categories) : null)),
        h("span", { className: "skh-flexspacer" }),
        stats ? h("span", { className: "skh-m-stats", title: `共 ${stats.total} 个技能，其中 ${stats.visible} 个在面板可见，${stats.customized} 个已自定义` }, `${stats.visible} 个可见`, h("i", null), `${stats.categories} 个场景`) : null,
        h("button", { type: "button", className: "skh-iconbtn", "aria-label": "关闭管理页", title: "关闭，回到对话", onClick: closeManager }, h(Icon, { name: "x", size: 18 })));
      let body: any;
      if (catalog) {
        body = h("div", { className: "skh-m-body" }, g.tab === "skills" ? h(SkillsAdmin, { catalog }) : h(CategoriesAdmin, { catalog }), h(Toast, null));
      } else if (g.error) {
        const errorBox = h("div", { className: "skh-center skh-error" },
          h("span", { className: "skh-error-icon" }, h(Icon, { name: "alert", size: 26 })),
          h("strong", null, "暂时读不到技能列表"), h("span", null, g.error),
          h("button", { type: "button", className: "skh-btn skh-btn-primary", onClick: () => reloadCatalog({ force: true }) }, h(Icon, { name: "refresh", size: 15 }), "重新加载"));
        body = h("div", { className: "skh-m-body skh-m-loading" }, errorBox);
      } else {
        const loadingBox = h("div", { className: "skh-center skh-loading" }, h("div", { className: "skh-spinner" }), h("strong", null, "正在整理技能…"));
        body = h("div", { className: "skh-m-body skh-m-loading" }, loadingBox);
      }
      const manager = h("div", { className: "skh-manager", role: "dialog", "aria-modal": "true", "aria-label": "技能中心管理页" }, head, body);
      const shell = h("div", { className: "skh-root skh-manager-backdrop", onMouseDown: (event: any) => { if (event.target === event.currentTarget) closeManager(); } }, manager);
      return h(Portal, null, shell);
    }

    // ---------- 样式 ----------
    const CSS = `
.skh-entry,.skh-root{
  --skh-accent:#5268f5;--skh-accent-2:#7558f4;--skh-accent-soft:rgba(82,104,245,.11);
  --skh-bg:var(--dsw-alias-bg-layer-1,#ffffff);--skh-soft:var(--dsw-alias-bg-layer-2,#f5f7fb);--skh-el:var(--dsw-alias-bg-layer-3,#ffffff);
  --skh-text:var(--dsw-alias-label-primary,#1e2433);--skh-text2:var(--dsw-alias-label-secondary,#536074);--skh-muted:var(--dsw-alias-label-tertiary,#7d889d);
  --skh-border:var(--dsw-alias-border-l1,rgba(24,39,75,.11));--skh-border2:var(--dsw-alias-border-l2,rgba(24,39,75,.18));
  --skh-hover:var(--dsw-alias-interactive-bg-hover,rgba(82,104,245,.065));--skh-danger:#d9485f;--skh-success:#13936b;
  --skh-font:var(--dsw-alias-font-family,"Segoe UI","Microsoft YaHei UI","PingFang SC",system-ui,sans-serif);
  --skh-mono:"Cascadia Code","SFMono-Regular",Consolas,monospace;
}
.skh-root,.skh-root *,.skh-entry{box-sizing:border-box}
.skh-root{font-family:var(--skh-font);color:var(--skh-text);font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased}
.skh-svg{display:inline-block;flex:none;vertical-align:middle}
.skh-root button,.skh-root input,.skh-root textarea,.skh-root select{font:inherit;color:inherit}
.skh-root button{cursor:pointer}
.skh-root button:disabled{cursor:not-allowed}
.skh-root :focus-visible,.skh-entry:focus-visible{outline:2px solid var(--skh-accent);outline-offset:1px}
.skh-flexspacer{flex:1 1 auto}
.skh-entry{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 9px;border-radius:9px;color:var(--skh-text2);font:600 12.5px/1 var(--skh-font);cursor:pointer;white-space:nowrap;transition:background .15s,color .15s,box-shadow .15s;position:relative}
.skh-entry:hover{background:var(--skh-hover);color:var(--skh-accent)}
.skh-entry.is-open{background:var(--skh-accent-soft);color:var(--skh-accent)}
.skh-entry .skh-svg{color:var(--skh-accent)}
.skh-entry-count{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:18px;padding:0 5px;border-radius:99px;background:var(--skh-accent-soft);color:var(--skh-accent);font-size:10.5px;font-weight:700;font-variant-numeric:tabular-nums}

/* 浏览面板 */
.skh-picker{position:fixed;z-index:2147483001;display:flex;flex-direction:column;overflow:hidden;background:var(--skh-bg);border:1px solid var(--skh-border);border-radius:20px;box-shadow:0 28px 70px rgba(15,23,42,.24),0 6px 20px rgba(15,23,42,.09);animation:skh-rise .17s cubic-bezier(.2,.8,.2,1);isolation:isolate}
.skh-p-head{display:flex;align-items:center;gap:12px;padding:15px 16px 14px 18px;border-bottom:1px solid var(--skh-border);background:var(--skh-bg);flex:none}
.skh-tagbar{display:flex;align-items:center;gap:10px;min-width:0;padding:9px 16px 9px 18px;border-bottom:1px solid var(--skh-border);background:var(--skh-soft);flex:none}
.skh-tagbar-label{flex:none;font-size:11.5px;font-weight:700;letter-spacing:.02em;color:var(--skh-muted);white-space:nowrap}
.skh-tagfilters{display:flex;align-items:center;gap:6px;min-width:0;flex:1 1 auto;overflow-x:auto;scrollbar-width:none;padding:1px}
.skh-tagfilters::-webkit-scrollbar{display:none}
.skh-filterchip{--skh-tag-color:var(--skh-accent);--skh-tag-soft:var(--skh-accent-soft);display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px 0 8px;border-radius:99px;border:1px solid var(--skh-border);background:var(--skh-bg);color:var(--skh-text2);font-size:12px;font-weight:600;line-height:1;white-space:nowrap;flex:none;transition:background .15s,border-color .15s,color .15s,box-shadow .15s}
.skh-filterchip:hover:not(.is-active){border-color:var(--skh-tag-color);color:var(--skh-text);background:var(--skh-bg)}
.skh-filterchip.is-active{border-color:transparent;background:var(--skh-tag-color);color:#fff;box-shadow:0 3px 9px color-mix(in srgb,var(--skh-tag-color) 28%,transparent)}
.skh-tagdot{width:6px;height:6px;border-radius:99px;background:var(--skh-tag-color);flex:none}
.skh-filterchip.is-active .skh-tagdot{background:#fff;opacity:.9}
.skh-filterchip-count{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:99px;background:var(--skh-soft);color:var(--skh-muted);font-size:10px;font-weight:700;font-variant-numeric:tabular-nums}
.skh-filterchip.is-active .skh-filterchip-count{background:rgba(255,255,255,.22);color:#fff}
.skh-filterclear{flex:none;height:26px;padding:0 7px;border:0;border-radius:7px;background:transparent;color:var(--skh-muted);font-size:11.5px;font-weight:600;white-space:nowrap}
.skh-filterclear:hover{background:var(--skh-bg);color:var(--skh-accent)}
.skh-brand{display:flex;align-items:center;gap:10px;min-width:0;flex:none}
.skh-brandmark{display:inline-flex;align-items:center;justify-content:center;width:35px;height:35px;border-radius:11px;color:#fff;background:linear-gradient(140deg,#5a8dff 0%,#5268f5 52%,#8058ee 100%);box-shadow:0 5px 13px rgba(82,104,245,.3),inset 0 1px 0 rgba(255,255,255,.22);flex:none}
.skh-brand-text{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.skh-brand-text strong{font-size:16px;font-weight:720;letter-spacing:.02em;color:var(--skh-text);white-space:nowrap}
.skh-brand-text small{font-size:11px;color:var(--skh-muted);margin-top:3px;white-space:nowrap}
.skh-search{display:flex;align-items:center;gap:7px;flex:1 1 auto;min-width:0;height:38px;padding:0 11px;margin-left:4px;border-radius:11px;background:var(--skh-soft);border:1px solid transparent;color:var(--skh-muted);transition:border-color .15s,background .15s,box-shadow .15s}
.skh-search:focus-within{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 3px var(--skh-accent-soft)}
.skh-search input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--skh-text);font-size:13px;padding:0}
.skh-search input::placeholder{color:var(--skh-muted);opacity:.92}
.skh-search-clear{display:inline-flex;align-items:center;justify-content:center;width:21px;height:21px;border:0;border-radius:6px;background:transparent;color:var(--skh-muted);padding:0}
.skh-search-clear:hover{background:var(--skh-hover);color:var(--skh-text)}
.skh-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border-radius:9px;border:1px solid var(--skh-border);background:var(--skh-bg);color:var(--skh-text2);font-size:12.5px;font-weight:600;white-space:nowrap;transition:background .15s,border-color .15s,color .15s,box-shadow .15s,transform .1s}
.skh-btn:hover:not(:disabled){background:var(--skh-hover);border-color:var(--skh-border2);color:var(--skh-text)}
.skh-btn:active:not(:disabled){transform:translateY(1px)}
.skh-btn:disabled{opacity:.44}
.skh-btn-primary{border-color:transparent;color:#fff;background:linear-gradient(135deg,#536dff,#6d55ef);box-shadow:0 4px 11px rgba(82,104,245,.24)}
.skh-btn-primary:hover:not(:disabled){background:linear-gradient(135deg,#4763f4,#6049e5);border-color:transparent;color:#fff;box-shadow:0 5px 14px rgba(82,104,245,.3)}
.skh-btn-quiet{border-color:transparent;background:transparent;color:var(--skh-muted)}
.skh-btn-quiet:hover:not(:disabled){background:var(--skh-soft);border-color:transparent}
.skh-btn-quiet.is-danger{background:rgba(217,72,95,.1);color:var(--skh-danger)}
.skh-btn-small{height:29px;padding:0 9px;font-size:12px;border-radius:8px}
.skh-manage-entry{padding:0 11px;flex:none}
.skh-iconbtn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;border:0;background:transparent;color:var(--skh-muted);padding:0;flex:none;transition:background .15s,color .15s}
.skh-iconbtn:hover:not(:disabled){background:var(--skh-hover);color:var(--skh-text)}
.skh-iconbtn:disabled{opacity:.3}
.skh-iconbtn-small{width:26px;height:26px;border-radius:7px}
.skh-picker-close{width:34px;height:34px}
.skh-p-body{display:grid;grid-template-columns:206px minmax(0,1fr);flex:1;min-height:0}
.skh-p-onlybody{display:flex;flex:1;min-height:0}
.skh-p-onlybody>.skh-center{flex:1}
.skh-p-aside{display:flex;flex-direction:column;gap:3px;padding:15px 10px 12px;background:var(--skh-soft);border-right:1px solid var(--skh-border);overflow-y:auto;min-height:0}
.skh-side-label{font-size:10.5px;font-weight:700;letter-spacing:.1em;color:var(--skh-muted);padding:2px 9px 8px}
.skh-catbtn{display:flex;align-items:center;gap:8px;width:100%;height:36px;padding:0 9px;border:0;border-radius:9px;background:transparent;color:var(--skh-text2);text-align:left;position:relative;transition:background .13s,color .13s;flex:none}
.skh-catbtn:hover{background:var(--skh-hover);color:var(--skh-text)}
.skh-catbtn.is-active{background:var(--skh-bg);color:var(--skh-text);box-shadow:0 1px 2px rgba(15,23,42,.06),0 2px 8px rgba(15,23,42,.04);font-weight:650}
.skh-catbtn.is-active::before{content:"";position:absolute;left:0;top:9px;bottom:9px;width:3px;border-radius:0 4px 4px 0;background:var(--skh-cat)}
.skh-catbtn-icon{display:inline-flex;align-items:center;justify-content:center;width:23px;height:23px;border-radius:7px;background:var(--skh-cat-soft);color:var(--skh-cat);flex:none}
.skh-catbtn-name{flex:1;min-width:0;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.skh-catbtn-count{font-size:11px;color:var(--skh-muted);font-variant-numeric:tabular-nums;padding-right:2px}
.skh-catbtn.is-active .skh-catbtn-count{color:var(--skh-cat);font-weight:650}
.skh-aside-tip{margin-top:auto;display:flex;gap:8px;align-items:flex-start;padding:11px 9px 5px;color:var(--skh-muted);font-size:11.5px;line-height:1.65}
.skh-aside-tip-icon{color:var(--skh-accent);margin-top:2px;flex:none}
.skh-aside-tip code{font-family:var(--skh-mono);font-size:10.8px;background:var(--skh-accent-soft);color:var(--skh-accent);padding:1px 4px;border-radius:4px;font-weight:600}
.skh-p-main{display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--skh-bg);position:relative}
.skh-main-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px 10px;flex:none}
.skh-main-titlewrap{display:flex;align-items:center;gap:10px;min-width:0}
.skh-main-titlewrap>span:last-child{display:flex;flex-direction:column;min-width:0}
.skh-main-titlewrap strong{font-size:14px;font-weight:700;line-height:1.3;color:var(--skh-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skh-main-titlewrap small{font-size:11.5px;color:var(--skh-muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skh-main-icon{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:10px;flex:none}
.skh-main-icon-all{color:#5268f5;background:rgba(82,104,245,.11)}
.skh-main-meta{flex:none;font-size:11.5px;color:var(--skh-muted);white-space:nowrap}
.skh-p-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px 20px;scrollbar-gutter:stable;position:relative}
.skh-group{margin-top:11px}
.skh-group:first-child{margin-top:3px}
.skh-group-head{display:flex;align-items:center;gap:7px;padding:5px 3px 8px;min-width:0}
.skh-group-dot{width:7px;height:7px;border-radius:99px;flex:none}
.skh-group-head strong{font-size:12.5px;font-weight:700;color:var(--skh-text);white-space:nowrap}
.skh-group-count{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:18px;padding:0 5px;border-radius:99px;background:var(--skh-soft);color:var(--skh-muted);font-size:10.5px;font-weight:650;font-variant-numeric:tabular-nums}
.skh-group-head small{margin-left:5px;min-width:0;color:var(--skh-muted);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skh-cards{display:flex;flex-direction:column;gap:7px}
.skh-card{display:flex;align-items:center;gap:12px;width:100%;padding:11px 12px 11px 12px;text-align:left;border:1px solid var(--skh-border);border-radius:13px;background:var(--skh-el);color:inherit;box-shadow:0 1px 1px rgba(15,23,42,.025);transition:border-color .15s,box-shadow .15s,background .15s,transform .15s;position:relative}
.skh-card:hover:not(:disabled){border-color:var(--skh-cat);box-shadow:0 5px 16px rgba(15,23,42,.075);background:var(--skh-bg);transform:translateY(-1px)}
.skh-card:active:not(:disabled){transform:translateY(0);background:var(--skh-hover)}
.skh-card:disabled{opacity:.58}
.skh-card-icon{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:11px;background:var(--skh-cat-soft);color:var(--skh-cat);flex:none}
.skh-card-body{display:flex;flex-direction:column;flex:1;min-width:0}
.skh-card-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.skh-card-title{font-size:13.5px;font-weight:680;color:var(--skh-text);line-height:1.45}
.skh-card-cmd{font-family:var(--skh-mono);font-size:11px;line-height:1.55;padding:1px 6px;border-radius:6px;background:var(--skh-cat-soft);color:var(--skh-cat);font-weight:600;letter-spacing:-.015em;white-space:nowrap}
.skh-tag{font-size:10px;line-height:1.5;padding:1px 6px;border-radius:5px;color:var(--skh-tag-color,var(--skh-muted));background:var(--skh-tag-soft,var(--skh-soft));font-weight:600;white-space:nowrap}
.skh-usage{display:inline-flex;align-items:center;gap:3px;font-size:10.5px;color:var(--skh-muted);white-space:nowrap}
.skh-card-summary{font-size:12.5px;line-height:1.62;color:var(--skh-text2);margin-top:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.skh-card-scenario{display:flex;align-items:flex-start;gap:6px;font-size:11.5px;line-height:1.6;color:var(--skh-muted);margin-top:4px;min-width:0}
.skh-scenario-label{flex:none;color:var(--skh-cat);font-weight:650;font-size:10.5px;line-height:1.75;padding:0 5px;border-radius:5px;background:var(--skh-cat-soft);white-space:nowrap}
.skh-scenario-text{min-width:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.skh-card-example{display:flex;align-items:flex-start;gap:6px;align-self:flex-start;max-width:100%;margin-top:5px;padding:4px 8px 4px 9px;border-left:3px solid var(--skh-cat);border-radius:0 7px 7px 0;background:var(--skh-cat-soft);font-size:11.5px;line-height:1.65}
.skh-example-label{flex:none;color:var(--skh-cat);font-weight:700;font-size:10.5px;line-height:1.8;white-space:nowrap}
.skh-example-text{min-width:0;color:var(--skh-text);overflow-wrap:anywhere;text-wrap:pretty}
.skh-card-action{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:none;min-width:52px;height:28px;padding:0 8px;border-radius:8px;font-size:11.5px;font-weight:600;color:var(--skh-muted);background:var(--skh-soft);opacity:.78;transition:all .15s}
.skh-card:hover:not(:disabled) .skh-card-action{color:#fff;background:var(--skh-cat);opacity:1}
.skh-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:42px 24px;color:var(--skh-muted);text-align:center;font-size:12.5px}
.skh-center strong{font-size:14px;color:var(--skh-text);font-weight:680}
.skh-center .skh-btn{margin-top:8px}
.skh-spinner{width:26px;height:26px;border-radius:99px;border:2.5px solid var(--skh-border);border-top-color:var(--skh-accent);animation:skh-spin .85s linear infinite;margin-bottom:3px}
.skh-btn-spinner{width:13px;height:13px;border-radius:99px;border:2px solid rgba(255,255,255,.45);border-top-color:#fff;display:inline-block;animation:skh-spin .75s linear infinite}
.skh-error-icon,.skh-empty-art{display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:16px;background:var(--skh-soft);color:var(--skh-muted);margin-bottom:3px}
.skh-error-icon{color:var(--skh-danger);background:rgba(217,72,95,.09)}
.skh-toast{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:5;display:inline-flex;align-items:center;gap:7px;max-width:min(480px,calc(100% - 36px));padding:9px 14px;border-radius:11px;color:#fff;background:#24324a;box-shadow:0 8px 24px rgba(15,23,42,.24);font-size:12.5px;line-height:1.45;animation:skh-toastin .19s ease-out}
.skh-toast.is-error{background:#b8384d}
.skh-toast span{min-width:0}
.skh-p-onlybody{position:relative}
.skh-picker>.skh-toast{position:absolute}

/* 管理页 */
.skh-manager-backdrop{position:fixed;inset:0;z-index:2147483002;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.46);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);animation:skh-fade .16s ease-out}
.skh-manager{position:relative;display:flex;flex-direction:column;width:min(1120px,100%);height:min(760px,100%);background:var(--skh-bg);border:1px solid var(--skh-border);border-radius:22px;box-shadow:0 32px 90px rgba(7,11,29,.38),0 8px 24px rgba(7,11,29,.16);overflow:hidden;animation:skh-rise .19s cubic-bezier(.2,.8,.2,1)}
.skh-m-head{display:flex;align-items:center;gap:18px;padding:18px 20px 16px 22px;border-bottom:1px solid var(--skh-border);flex:none;min-width:0}
.skh-brand-manager{flex:none}
.skh-brand-manager .skh-brandmark{width:39px;height:39px;border-radius:12px}
.skh-brand-manager .skh-brand-text strong{font-size:17px;display:flex;align-items:center;gap:7px}
.skh-manager-pill{font-size:10px;font-weight:650;letter-spacing:.06em;padding:2px 6px;border-radius:6px;color:var(--skh-accent);background:var(--skh-accent-soft);margin-left:1px}
.skh-m-tabs{display:inline-flex;align-items:center;gap:3px;padding:3px;border-radius:11px;background:var(--skh-soft);flex:none}
.skh-tab{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px;border:0;border-radius:8px;background:transparent;color:var(--skh-muted);font-size:12.5px;font-weight:600;white-space:nowrap;transition:all .15s}
.skh-tab:hover{color:var(--skh-text)}
.skh-tab.is-active{background:var(--skh-bg);color:var(--skh-accent);box-shadow:0 1px 3px rgba(15,23,42,.09)}
.skh-tab>span{display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:17px;padding:0 5px;border-radius:99px;background:var(--skh-hover);font-size:10px;font-weight:650;color:inherit}
.skh-m-stats{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;color:var(--skh-muted);white-space:nowrap;flex:none}
.skh-m-stats i{width:3px;height:3px;border-radius:99px;background:var(--skh-muted);opacity:.6}
.skh-m-body{display:flex;flex:1;min-height:0;position:relative}
.skh-m-loading{align-items:stretch}
.skh-m-loading>.skh-center{flex:1}
.skh-m-skills{display:grid;grid-template-columns:320px minmax(0,1fr);flex:1;min-height:0;width:100%}
.skh-m-list{display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--skh-border);background:var(--skh-soft)}
.skh-list-head{padding:14px 12px 9px;flex:none}
.skh-search-small{height:35px;border-radius:10px;margin:0;background:var(--skh-bg);border:1px solid var(--skh-border)}
.skh-search-small input{font-size:12.5px}
.skh-list-meta{font-size:11px;color:var(--skh-muted);padding:8px 3px 0}
.skh-listscroll{flex:1;min-height:0;overflow-y:auto;padding:4px 8px 14px}
.skh-list-empty{font-size:12px;color:var(--skh-muted);padding:24px 12px;text-align:center}
.skh-listitem{display:flex;align-items:center;gap:8px;width:100%;padding:8px 9px;margin:2px 0;border:1px solid transparent;border-radius:10px;background:transparent;text-align:left;color:var(--skh-text2);transition:background .13s,border-color .13s}
.skh-listitem:hover{background:var(--skh-hover);color:var(--skh-text)}
.skh-listitem.is-active{background:var(--skh-bg);border-color:var(--skh-border);color:var(--skh-text);box-shadow:0 1px 3px rgba(15,23,42,.055)}
.skh-listitem-dot{width:7px;height:7px;border-radius:99px;flex:none}
.skh-listitem-text{display:flex;flex-direction:column;flex:1;min-width:0;gap:1px}
.skh-listitem-text strong{font-size:12.5px;font-weight:620;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45}
.skh-listitem-text code{font-family:var(--skh-mono);font-size:10.5px;color:var(--skh-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45}
.skh-listitem.is-active .skh-listitem-text code{color:var(--skh-accent)}
.skh-minidot{width:5px;height:5px;border-radius:99px;background:var(--skh-accent);flex:none}
.skh-hiddenmark{display:inline-flex;color:var(--skh-muted);flex:none}
.skh-listitem-usage{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:var(--skh-hover);color:var(--skh-muted);font-size:10px;font-weight:650;flex:none;font-variant-numeric:tabular-nums}
.skh-editor{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0;overflow-y:auto;padding:22px 26px 20px;position:relative}
.skh-ed-head{display:flex;align-items:center;gap:12px;padding-bottom:17px;border-bottom:1px solid var(--skh-border);flex:none}
.skh-ed-icon{display:inline-flex;align-items:center;justify-content:center;width:47px;height:47px;border-radius:14px;flex:none}
.skh-ed-title{display:flex;flex-direction:column;flex:1;min-width:0;gap:4px}
.skh-ed-titleline{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.skh-ed-titleline strong{font-size:18px;font-weight:710;line-height:1.35;letter-spacing:.005em;color:var(--skh-text);overflow-wrap:anywhere}
.skh-ed-titleline code{font-family:var(--skh-mono);font-size:11.5px;line-height:1.6;font-weight:600;color:var(--skh-accent);background:var(--skh-accent-soft);padding:1px 7px;border-radius:6px}
.skh-badge-custom{font-size:10px;font-weight:650;padding:1px 6px;line-height:1.7;border-radius:5px;color:#9a6700;background:rgba(245,170,35,.15)}
.skh-ed-sub{font-size:11.5px;color:var(--skh-muted)}
.skh-ed-watermark{display:inline-flex;align-items:center;gap:5px;flex:none;padding:4px 8px;border-radius:7px;background:var(--skh-soft);font-size:10.5px;color:var(--skh-muted)}
.skh-form{display:flex;flex-direction:column;gap:15px;padding-top:16px;flex:none}
.skh-form-row{display:flex;gap:18px;align-items:flex-start}
.skh-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.skh-field-grow{flex:1}
.skh-field-label{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;min-width:0}
.skh-field-label strong{font-size:12.5px;font-weight:680;color:var(--skh-text);white-space:nowrap}
.skh-field-label small{font-size:11px;color:var(--skh-muted);line-height:1.5}
.skh-field input[type=text],.skh-field textarea,.skh-field select{width:100%;border:1px solid var(--skh-border);border-radius:10px;background:var(--skh-soft);color:var(--skh-text);font-size:13px;line-height:1.6;padding:9px 11px;outline:0;transition:border-color .15s,background .15s,box-shadow .15s;resize:vertical;min-height:38px}
.skh-field input[type=text]{height:38px;padding-top:0;padding-bottom:0}
.skh-field textarea{min-height:64px;display:block}
.skh-field input[type=text]:hover,.skh-field textarea:hover,.skh-field select:hover{border-color:var(--skh-border2)}
.skh-field input[type=text]:focus,.skh-field textarea:focus,.skh-field select:focus{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 3px var(--skh-accent-soft)}
.skh-field input::placeholder,.skh-field textarea::placeholder{color:var(--skh-muted);opacity:.88}
.skh-field select{appearance:auto;cursor:pointer}
.skh-field-switch{flex:none;width:210px}
.skh-switch{display:inline-flex;align-items:center;width:38px;height:22px;padding:2px;border-radius:99px;border:0;background:var(--skh-border2);transition:background .16s;flex:none;margin-top:2px}
.skh-switch.is-on{background:var(--skh-accent)}
.skh-switch-knob{display:block;width:18px;height:18px;border-radius:99px;background:#fff;box-shadow:0 1px 3px rgba(15,23,42,.25);transition:transform .16s cubic-bezier(.2,.8,.2,1)}
.skh-switch.is-on .skh-switch-knob{transform:translateX(16px)}
.skh-ed-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:21px;padding-top:16px;border-top:1px solid var(--skh-border);flex:none}
.skh-ed-foot-left,.skh-ed-foot-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.skh-dirtyhint{font-size:11px;color:var(--skh-muted);margin-top:12px;display:flex;align-items:center;gap:6px;flex:none}
.skh-dirtyhint::before{content:"";width:5px;height:5px;border-radius:99px;background:#e9a91b}

/* 场景分类管理 */
.skh-cat-admin{display:flex;flex-direction:column;flex:1;min-height:0;width:100%;padding:18px 24px 0}
.skh-cat-toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 2px 14px;flex:none}
.skh-cat-toolbar-text{display:flex;flex-direction:column;gap:3px;min-width:0}
.skh-cat-toolbar-text strong{font-size:14px;font-weight:690;color:var(--skh-text)}
.skh-cat-toolbar-text small{font-size:11.5px;color:var(--skh-muted);line-height:1.6}
.skh-cat-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 3px 22px}
.skh-cat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:4px}
.skh-catcard{display:flex;flex-direction:column;gap:8px;padding:13px 13px 10px;border:1px solid var(--skh-border);border-radius:13px;background:var(--skh-el);transition:border-color .15s,box-shadow .15s}
.skh-catcard:hover{border-color:var(--skh-border2);box-shadow:0 3px 12px rgba(15,23,42,.055)}
.skh-catcard.is-dirty{border-color:var(--skh-cat)}
.skh-catcard-head{display:flex;align-items:center;gap:9px;min-width:0}
.skh-catcard-icon{display:inline-flex;align-items:center;justify-content:center;width:35px;height:35px;border-radius:10px;color:var(--skh-cat);background:var(--skh-cat-soft);flex:none}
.skh-catcard-title{display:flex;flex-direction:column;flex:1;min-width:0;gap:1px}
.skh-catcard-title input[type=text]{width:100%;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--skh-text);font-size:13px;font-weight:680;height:26px;padding:0 5px;margin-left:-5px;outline:0}
.skh-catcard-title input[type=text]:hover{background:var(--skh-soft)}
.skh-catcard-title input[type=text]:focus{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 2px var(--skh-accent-soft)}
.skh-catcard-title strong{font-size:13px;font-weight:680;color:var(--skh-text);padding-left:0;line-height:1.45}
.skh-catcard-title small{font-size:10.5px;color:var(--skh-muted);padding-left:0;line-height:1.45}
.skh-catcard-order{display:flex;gap:1px;flex:none}
.skh-catcard-desc{width:100%;border:1px solid transparent;border-radius:8px;background:var(--skh-soft);color:var(--skh-text2);font-size:12px;line-height:1.62;padding:6px 8px;outline:0;resize:vertical;min-height:48px}
.skh-catcard-desc:focus{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 3px var(--skh-accent-soft)}
.skh-catcard-desc::placeholder{color:var(--skh-muted)}
.skh-catcard-actions{display:flex;align-items:center;gap:6px;min-height:29px}
.skh-catcard-actions .skh-btn-small{height:27px;padding:0 7px;font-size:11px;border-radius:7px}
.skh-catcard-saved{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:var(--skh-muted);padding-right:2px}
.skh-newcat{margin-bottom:12px;padding:15px 16px 13px;border:1px dashed var(--skh-cat);border-radius:14px;background:var(--skh-cat-soft)}
.skh-newcat-head{display:flex;align-items:center;gap:9px;margin-bottom:12px}
.skh-newcat-head strong{font-size:13.5px;font-weight:690;color:var(--skh-text)}
.skh-newcat-fields{display:flex;gap:14px}
.skh-newcat-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:13px}
.skh-newcat-hint{font-size:11px;color:var(--skh-muted);margin-right:auto;line-height:1.5}
.skh-iconpick{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:11px}
.skh-iconpick-label{font-size:11.5px;font-weight:650;color:var(--skh-text2);margin-right:4px}
.skh-iconchoice{display:inline-flex;align-items:center;justify-content:center;width:29px;height:29px;border-radius:8px;border:1px solid transparent;background:var(--skh-bg);color:var(--skh-muted);padding:0}
.skh-iconchoice:hover{color:var(--skh-text);border-color:var(--skh-border2)}
.skh-iconchoice.is-active{color:var(--skh-cat);border-color:var(--skh-cat);background:var(--skh-cat-soft);box-shadow:0 0 0 2px var(--skh-cat-soft)}
.skh-p-scroll::-webkit-scrollbar,.skh-p-aside::-webkit-scrollbar,.skh-listscroll::-webkit-scrollbar,.skh-editor::-webkit-scrollbar,.skh-cat-scroll::-webkit-scrollbar{width:8px;height:8px}
.skh-p-scroll::-webkit-scrollbar-thumb,.skh-p-aside::-webkit-scrollbar-thumb,.skh-listscroll::-webkit-scrollbar-thumb,.skh-editor::-webkit-scrollbar-thumb,.skh-cat-scroll::-webkit-scrollbar-thumb{background:var(--skh-border2);border-radius:99px;border:2px solid transparent;background-clip:padding-box}
.skh-p-scroll::-webkit-scrollbar-thumb:hover,.skh-listscroll::-webkit-scrollbar-thumb:hover,.skh-editor::-webkit-scrollbar-thumb:hover,.skh-cat-scroll::-webkit-scrollbar-thumb:hover{background:var(--skh-muted);background-clip:padding-box;border:2px solid transparent}
@keyframes skh-rise{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes skh-fade{from{opacity:0}to{opacity:1}}
@keyframes skh-spin{to{transform:rotate(360deg)}}
@keyframes skh-toastin{from{opacity:0;transform:translate(-50%,6px)}to{opacity:1;transform:translate(-50%,0)}}
@media (max-width:760px){
  .skh-picker{max-width:calc(100vw - 12px)}
  .skh-brand-text small{display:none}
  .skh-manage-entry span{display:none}
  .skh-p-body{grid-template-columns:minmax(0,1fr)}
  .skh-p-aside{display:none}
  .skh-group-head small{display:none}
  .skh-card-action{display:none}
  .skh-p-head{gap:8px;padding:12px 12px}
  .skh-tagbar{gap:8px;padding:8px 12px}
  .skh-tagbar-label{font-size:0}
  .skh-tagbar-label::after{content:"标签";font-size:11.5px}
  .skh-main-head{padding:12px 14px 8px}
  .skh-p-scroll{padding:2px 10px 16px 12px}
  .skh-m-head{flex-wrap:wrap;gap:10px;padding:14px 15px}
  .skh-m-stats{display:none}
  .skh-m-skills{grid-template-columns:minmax(0,1fr)}
  .skh-m-list{display:none}
  .skh-editor{padding:18px 16px}
  .skh-form-row{flex-direction:column}
  .skh-field-switch{width:auto}
  .skh-cat-grid{grid-template-columns:minmax(0,1fr)}
  .skh-newcat-fields{flex-direction:column}
  .skh-cat-toolbar{align-items:flex-start;flex-direction:column}
  .skh-manager{border-radius:16px}
  .skh-m-body{overflow-y:auto}
  .skh-editor{overflow:visible}
}
@media (prefers-reduced-motion:reduce){
  .skh-picker,.skh-manager,.skh-manager-backdrop,.skh-toast{animation:none}
  .skh-spinner,.skh-btn-spinner{animation-duration:1.8s}
}
`;

    const inject = ["slots"];

    function apply(ctx: HubSlotContext) {
      if (typeof document !== "undefined") {
        let style = document.getElementById("dsh-skill-hub-style");
        if (!style) {
          style = document.createElement("style");
          style.id = "dsh-skill-hub-style";
          style.setAttribute("data-dsh-skill-hub", "style");
          document.head.appendChild(style);
        }
        if (style.textContent !== CSS) style.textContent = CSS;
      }
      ctx.effect(() => ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
        name: "conversation.input.left",
        id: "dsh-skill-hub-entry",
        order: 9,
        label: () => "技能中心",
      }, EntryButton)), "dsh-skill-hub: entry");
      ctx.effect(() => ctx.slots.inject("conversation.input.overlay", () => ctx.slots.register({
        name: "conversation.input.overlay",
        id: "dsh-skill-hub-picker",
        order: 4,
        label: () => "技能中心浏览面板",
      }, PickerPortal)), "dsh-skill-hub: picker");
      ctx.effect(() => ctx.slots.inject("shell.overlay", () => ctx.slots.register({
        name: "shell.overlay",
        id: "dsh-skill-hub-manager",
        order: 210,
        label: () => "技能中心管理页",
      }, ManagerPortal)), "dsh-skill-hub: manager");
    }

    module.exports = { inject, apply };
    return module.exports;
  },
});
