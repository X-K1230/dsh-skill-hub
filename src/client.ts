import type { Catalog, CatalogCategory, ComposerActions, HubStateView, SavedSkillDocument, SkillDocument, SkillDraftFields, SkillEditorMeta, SkillFileEntry, SkillKind, SkillOtherField, SkillTagInfo, SkillTranslationResult, SkillView, UsageEntry } from "./types.js";

declare global {
  interface Window {
    __ModuleLoader__: { load(definition: { id: string; factory: (require: (id: string) => unknown) => { inject?: string[]; apply?: (ctx: HubSlotContext) => void } }): void };
  }
}

interface Toast { id: number; message: string; type: string }
type EditorTranslateField = "description" | "whenToUse" | "body" | "content";
interface EditorSession {
  name: string; title: string; command: string; path: string; root: string | null; files: SkillFileEntry[]; filesTruncated: boolean;
  main: boolean; file: string; revision: string; content: string; original: string;
  mode: "structured" | "raw"; metadata: SkillDraftFields | null; originalMeta: SkillDraftFields | null; otherFields: SkillOtherField[];
  loading: boolean; saving: boolean; translating: EditorTranslateField | null; loadError: string | null; saveError: string | null;
  confirmLeave: boolean; confirmSwitchFile: string | null;
}
interface EditorHandlers {
  onBack: () => void; onRetry: () => void; onChangeContent: (content: string) => void; onMetaChange: (patch: Partial<SkillDraftFields>) => void;
  onModeChange: (mode: "structured" | "raw") => void; onTranslate: (field: EditorTranslateField) => void; onSelectFile: (file: string) => void;
  onSave: () => void; onContinue: () => void; onDiscard: () => void;
}
interface SkillPick { name: string; reason: string }
interface RecommendationState {
  status: "waiting" | "done" | "error";
  picks: SkillPick[];
  summary: string;
  error: string | null;
  baselineSeq: number;
  startedAt: number;
  requestId: number;
  active: boolean;
  draftUsed: string;
  candidateNames: string[];
  candidateCount: number;
}
interface AssistantReply { seq: number; time: number; status: string; text: string; hasToolCall: boolean }
interface ClientGlobals extends HubStateView { catalog: Catalog | null; loading: boolean; error: string | null; picker: boolean; toast: Toast | null; cwd: string | null; draft: string; composerActions: ComposerActions | null; lastLoadedAt: number; editor: EditorSession | null; recommendation: RecommendationState | null }
type CommandHit = { start: number; end: number };
type Tone = { color: string; soft: string };
interface PanelPosition { left: number; bottom: number; width: number; height: number }
interface SkillCardProps { skill: SkillView; category: CatalogCategory; categories: CatalogCategory[]; tone: Tone; busy: boolean; recommendation?: { rank: number; reason: string } | null; canMoveUp: boolean; canMoveDown: boolean; onPick: () => void; onEdit: () => void; onMove: (direction: -1 | 1) => void; onCategory: (categoryId: string) => void; onRemove: () => void; onRestore: () => void }
interface BrowseTag extends SkillTagInfo { count: number; total: number }
interface SkillGroupView { category: CatalogCategory; items: SkillView[] }
interface BrowseModel {
  categories: CatalogCategory[]; visible: SkillView[]; hiddenSkills: SkillView[]; hiddenCount: number; showingRemoved: boolean; needle: string; activeId: string; activeTag: string; scoped: SkillView[];
  tags: BrowseTag[]; matches: SkillView[]; activeTagInfo: SkillTagInfo | null; filterNotes: string[]; groups: SkillGroupView[];
  activeCategory: CatalogCategory | null; activeTone: Tone; totalVisible: number; recommendationActive: boolean;
}
interface HubApi { ok?: boolean; error?: { message?: string }; value?: unknown }
interface HubSlotContext { get?(name: string): unknown; effect(callback: () => unknown, label?: string): unknown; slots: { inject(name: string, callback: () => unknown): unknown; register(options: { name: string; id: string; order: number; label?: () => string }, component: unknown): unknown } }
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

    // ---------- 模块状态与同源桥 ----------
    const G: ClientGlobals = {
      catalog: null,
      loading: false,
      error: null,
      picker: false,
      showHidden: false,
      activeCat: "all",
      activeTag: "all",
      query: "",
      toast: null,
      cwd: null,
      draft: "",
      composerActions: null,
      lastLoadedAt: 0,
      editor: null,
      recommendation: null,
    };
    const listeners = new Set<() => void>();
    let toastTimer: ReturnType<typeof setTimeout> | undefined;
    let recommendationTimer: ReturnType<typeof setTimeout> | undefined;
    let conversationSnapshot: unknown = null;
    let loadSeq = 0;
    let editorSeq = 0;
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
          G.catalog = value;
          if (G.showHidden && !value.skills.some((skill) => skill.hidden)) G.showHidden = false;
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
      G.showHidden = false;
      G.activeCat = "all";
      G.activeTag = "all";
      G.query = "";
      G.toast = null;
      G.editor = null;
      editorSeq += 1;
      emit();
    }

    function closePicker() {
      editorSeq += 1;
      G.editor = null;
      if (!G.picker) return;
      G.picker = false;
      emit();
    }

    function draftFromMeta(meta: SkillEditorMeta | SkillDraftFields): SkillDraftFields {
      return { description: meta.description, whenToUse: meta.whenToUse, modelInvocable: meta.modelInvocable, userInvocable: meta.userInvocable, body: meta.body };
    }

    function draftEqual(left: SkillDraftFields | null | undefined, right: SkillDraftFields | null | undefined): boolean {
      return Boolean(left && right && left.description === right.description && left.whenToUse === right.whenToUse
        && left.modelInvocable === right.modelInvocable && left.userInvocable === right.userInvocable && left.body === right.body);
    }

    function editorDirty(session: EditorSession | null | undefined): boolean {
      if (!session || session.loading || session.saving || session.loadError) return false;
      if (session.main && session.mode === "structured" && session.metadata) return !draftEqual(session.metadata, session.originalMeta);
      return session.content !== session.original;
    }

    function editorBusy(session: EditorSession | null | undefined): boolean {
      return Boolean(session && (session.saving || Boolean(session.translating)));
    }

    function requestClosePicker(): void {
      const session = G.editor;
      if (session) {
        if (editorBusy(session)) return;
        if (editorDirty(session)) {
          if (!session.confirmLeave) { session.confirmLeave = true; session.confirmSwitchFile = null; emit(); }
          return;
        }
      }
      closePicker();
    }

    function requestLeaveEditor(): void {
      const session = G.editor;
      if (!session) return;
      if (editorBusy(session)) return;
      if (editorDirty(session)) {
        session.confirmLeave = true;
        session.confirmSwitchFile = null;
        emit();
        return;
      }
      editorSeq += 1;
      G.editor = null;
      emit();
    }

    function continueEditing(): void {
      const session = G.editor;
      if (!session) return;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
    }

    function discardEditing(): void {
      const session = G.editor;
      if (!session || editorBusy(session)) return;
      const switchTo = session.confirmSwitchFile;
      if (switchTo) {
        session.confirmLeave = false;
        session.confirmSwitchFile = null;
        beginLoadEditorFile(session, switchTo);
        return;
      }
      editorSeq += 1;
      G.editor = null;
      emit();
    }

    function applyEditorDocument(session: EditorSession, document: SkillDocument): void {
      session.path = document.path;
      session.root = document.root ?? null;
      session.files = Array.isArray(document.files) ? document.files : [];
      session.filesTruncated = Boolean(document.filesTruncated);
      session.main = document.main !== false;
      session.file = document.file || (session.main ? "SKILL.md" : "");
      session.revision = document.revision;
      session.content = document.content;
      session.original = document.content;
      session.metadata = null;
      session.originalMeta = null;
      session.otherFields = [];
      session.mode = "raw";
      if (session.main && document.metadata) {
        const draft = draftFromMeta(document.metadata);
        session.metadata = { ...draft };
        session.originalMeta = { ...draft };
        session.otherFields = Array.isArray(document.metadata.otherFields) ? document.metadata.otherFields : [];
        session.mode = "structured";
      }
      session.loading = false;
      session.loadError = null;
      session.saveError = null;
      session.translating = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
    }

    async function loadEditorDocument(seq: number, name: string, file?: string): Promise<void> {
      try {
        const cwd = G.cwd;
        const payload: Record<string, unknown> = { name };
        if (cwd) payload.cwd = cwd;
        if (file) payload.file = file;
        const raw = await api("/skill/read", payload);
        if (seq !== editorSeq || !G.editor || G.editor.name !== name) return;
        applyEditorDocument(G.editor, raw as SkillDocument);
        emit();
      } catch (err) {
        if (seq !== editorSeq || !G.editor || G.editor.name !== name) return;
        G.editor.loading = false;
        G.editor.loadError = err instanceof Error ? err.message : String(err);
        emit();
      }
    }

    function beginLoadEditorFile(session: EditorSession, file: string, targetMain?: boolean): void {
      const seq = ++editorSeq;
      const isMain = targetMain ?? session.files.some(item => item.type === "file" && item.main && item.path === file);
      session.loading = true;
      session.loadError = null;
      session.saveError = null;
      session.translating = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      session.path = "";
      session.content = "";
      session.original = "";
      session.revision = "";
      session.metadata = null;
      session.originalMeta = null;
      session.otherFields = [];
      session.mode = "raw";
      session.main = isMain;
      session.file = file;
      emit();
      void loadEditorDocument(seq, session.name, isMain ? undefined : file);
    }

    function openEditor(skill: SkillView): void {
      if (!skill.editable) { notify(skill.editBlockedReason || "这个技能不能在技能中心编辑。", "error"); return; }
      const seq = ++editorSeq;
      G.editor = {
        name: skill.name, title: skill.title, command: skill.command, path: "", root: null, files: [], filesTruncated: false,
        main: true, file: "SKILL.md", revision: "", content: "", original: "", mode: "raw", metadata: null, originalMeta: null, otherFields: [],
        loading: true, saving: false, translating: null, loadError: null, saveError: null, confirmLeave: false, confirmSwitchFile: null,
      };
      G.toast = null;
      emit();
      void loadEditorDocument(seq, skill.name);
    }

    function retryEditor(): void {
      const session = G.editor;
      if (!session || editorBusy(session)) return;
      beginLoadEditorFile(session, session.file, session.main);
    }

    function changeEditorContent(content: string): void {
      const session = G.editor;
      if (!session || editorBusy(session) || session.loading || session.loadError) return;
      session.content = content;
      session.saveError = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
    }

    function changeEditorMeta(patch: Partial<SkillDraftFields>): void {
      const session = G.editor;
      if (!session || !session.metadata || editorBusy(session) || session.loading || session.loadError) return;
      session.metadata = { ...session.metadata, ...patch };
      session.saveError = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
    }

    function changeEditorMode(mode: "structured" | "raw"): void {
      const session = G.editor;
      if (!session || !session.main || !session.metadata || session.mode === mode || session.loading || editorBusy(session) || session.loadError || editorDirty(session)) return;
      session.mode = mode;
      session.saveError = null;
      emit();
    }

    function selectEditorFile(file: string): void {
      const session = G.editor;
      if (!session || session.loading || editorBusy(session) || session.loadError || file === session.file) return;
      const entry = session.files.find(item => item.type === "file" && item.path === file);
      if (!entry || !entry.editable) return;
      if (editorDirty(session)) {
        session.confirmSwitchFile = file;
        session.confirmLeave = false;
        emit();
        return;
      }
      beginLoadEditorFile(session, file);
    }

    async function translateEditorField(field: EditorTranslateField): Promise<void> {
      const session = G.editor;
      if (!session || session.loading || editorBusy(session) || session.loadError) return;
      let text = "";
      if (field === "content") text = session.content;
      else if (session.main && session.mode === "structured" && session.metadata) text = session.metadata[field];
      if (!text.trim()) { notify("没有可翻译的内容", "error"); return; }
      if (text.length > 50000) { notify("要翻译的内容超过 50000 字符，请分段翻译", "error"); return; }
      session.translating = field;
      session.saveError = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
      try {
        const raw = await api("/skill/translate", { text, targetLanguage: "zh-CN" });
        if (G.editor !== session || session.translating !== field) return;
        const result = raw as SkillTranslationResult;
        if (field === "content") session.content = result.text;
        else if (session.metadata) session.metadata = { ...session.metadata, [field]: result.text };
        session.translating = null;
        const labels: Record<EditorTranslateField, string> = { description: "技能描述", whenToUse: "补充适用时机", body: "指令正文", content: "当前文件" };
        notify(`${labels[field]}已译成简体中文，请检查后保存`);
        emit();
      } catch (err) {
        if (G.editor !== session) return;
        session.translating = null;
        session.saveError = err instanceof Error ? err.message : String(err);
        emit();
      }
    }

    async function saveEditor(): Promise<void> {
      const session = G.editor;
      if (!session || editorBusy(session) || session.loading || session.loadError || !editorDirty(session)) return;
      const targetName = session.name;
      session.saving = true;
      session.saveError = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
      try {
        const payload: Record<string, unknown> = { name: targetName, baseRevision: session.revision };
        if (G.cwd) payload.cwd = G.cwd;
        if (session.main) {
          payload.file = session.file;
          if (session.mode === "structured" && session.metadata) payload.structured = session.metadata;
          else payload.content = session.content;
        } else {
          payload.file = session.file;
          payload.content = session.content;
        }
        const raw = await api("/skill/save", payload);
        const saved = raw as SavedSkillDocument;
        if (G.editor !== session) return;
        session.content = saved.content;
        session.original = saved.content;
        session.revision = saved.revision;
        if (saved.file) session.file = saved.file;
        if (session.main) {
          if (saved.metadata) {
            const draft = draftFromMeta(saved.metadata);
            session.metadata = { ...draft };
            session.originalMeta = { ...draft };
            session.otherFields = Array.isArray(saved.metadata.otherFields) ? saved.metadata.otherFields : [];
          } else {
            session.metadata = null;
            session.originalMeta = null;
            session.otherFields = [];
            session.mode = "raw";
          }
        }
        session.saving = false;
        session.saveError = null;
        const target = G.catalog ? G.catalog.skills.find((item) => item.name === targetName) : undefined;
        if (target && session.main && saved.summary !== undefined && saved.userInvocable !== undefined && saved.modelInvocable !== undefined) {
          target.summary = saved.summary;
          target.userInvocable = saved.userInvocable;
          target.modelInvocable = saved.modelInvocable;
        }
        notify(`已保存「${session.title}」`);
      } catch (err) {
        if (G.editor !== session) return;
        session.saving = false;
        session.saveError = err instanceof Error ? err.message : String(err);
        emit();
      }
    }

    function commandHits(draft: unknown, name: string): CommandHit[] {
      const text = typeof draft === "string" ? draft : "";
      const escaped = String(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      // 与 DSH 0.4 Host 端 SKILL_GESTURE /(^|\s)\/name(?=\s|$)/ 对齐；start 指向 '/' 便于删除时不粘连左右文字。
      const pattern = new RegExp(`(^|\\s)\\/${escaped}(?=\\s|$)`, "g");
      const hits: CommandHit[] = [];
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const offset = match[1] ? match[1].length : 0;
        hits.push({ start: match.index + offset, end: pattern.lastIndex });
      }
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
        // 用量参与默认排序；只改计数不重排会让界面顺序与服务端错位，下一次“上移/下移”带着旧邻居去交换就会跳错位置。
        void reloadCatalog({ force: true });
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
      folder: '<path d="M3 6.5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      languages: '<path d="M4 5h8M8 3v2M11.5 5c-.7 3.2-2.8 6-6 7.5M6.5 8.5c1.2 1.7 2.7 2.9 4.5 3.5M12.5 20l4-10 4 10M14.2 16.5h4.6"/>',
      sparkles: '<path d="m12 3 1.8 4.8L18 9.5l-4.2 1.9L12 16l-1.8-4.6L6 9.5l4.2-1.7z"/><path d="m19 14 .8 2.1L22 17l-2.2.9L19 20.5l-.8-2.6L16 17l2.2-.9zM5 15l.7 1.6L7.5 17l-1.8.7L5 19.5l-.7-1.8L2.5 17l1.8-.4z"/>',
      plug: '<path d="m9 2 1 6M15 2l-1 6M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v4"/>',
      box: '<path d="m12 2.5 8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2z"/><path d="m3.5 7.2 8.5 4.8 8.5-4.8M12 12v9.5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      pencil: '<path d="M4 20h4l10.5-10.5a2.12 2.12 0 0 0-3-3L5 17v3z"/><path d="m14.5 6.5 3 3"/>',
      back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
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
          if (G.picker) requestClosePicker(); else openPicker();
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
      matt: { id: "matt", label: "Matt Pocock", color: "#2563c9", soft: "rgba(37,99,201,.1)" },
      builtin: { id: "builtin", label: "DSH 自带", color: "#475569", soft: "rgba(71,85,105,.1)" },
      installed: { id: "installed", label: "已装扩展", color: "#0f8a72", soft: "rgba(15,138,114,.1)" },
    };
    const KIND_TAG_ORDER: SkillKind[] = ["poteto", "matt", "builtin", "installed"];
    function isKindTag(value: string): value is SkillKind { return value === "poteto" || value === "matt" || value === "builtin" || value === "installed"; }

    function swapItems<T>(items: readonly T[], from: number, to: number): T[] {
      const next = [...items];
      if (from === to || from < 0 || to < 0 || from >= next.length || to >= next.length) return next;
      const moved = next[from]!;
      next[from] = next[to]!;
      next[to] = moved;
      return next;
    }

    function browseModel(catalog: Catalog | null | undefined, state: HubStateView & { recommendation?: RecommendationState | null }): BrowseModel {
      const categories = catalog ? catalog.categories : [];
      const all = catalog ? catalog.skills : [];
      const visible = all.filter((skill) => !skill.hidden);
      const hiddenSkills = all.filter((skill) => skill.hidden);
      const showingRemoved = Boolean(state.showHidden);
      const needle = String(state.query || "").trim().toLowerCase();
      const activeId = state.activeCat !== "all" && categories.some((c) => c.id === state.activeCat) ? state.activeCat : "all";
      const activeTag: SkillKind | "all" = !showingRemoved && state.activeTag !== "all" && isKindTag(state.activeTag) ? state.activeTag : "all";
      const recommendation = state.recommendation;
      const recommendationActive = !showingRemoved && recommendation?.status === "done" && recommendation.active === true && Array.isArray(recommendation.picks);
      const recommendedNames = recommendationActive ? new Set(recommendation!.picks.map((pick) => pick.name)) : null;
      const sourceVisible = recommendedNames ? visible.filter((skill) => recommendedNames.has(skill.name)) : visible;
      const source = showingRemoved ? hiddenSkills : sourceVisible;
      const scoped = source.filter((skill) => {
        if (activeId !== "all" && skill.categoryId !== activeId) return false;
        if (!needle) return true;
        return [skill.title, skill.name, skill.summary, skill.example].some((text) => String(text || "").toLowerCase().includes(needle));
      });
      const tags = KIND_TAG_ORDER.map((id) => ({
        ...KIND_TAGS[id],
        count: scoped.filter((skill) => skill.kind === id).length,
        total: sourceVisible.filter((skill) => skill.kind === id).length,
      })).filter((tag) => tag.total > 0);
      const matches = activeTag === "all" ? scoped : scoped.filter((skill) => skill.kind === activeTag);
      const activeTagInfo = activeTag === "all" ? null : KIND_TAGS[activeTag];
      const filterNotes: string[] = [];
      if (recommendationActive) filterNotes.push("帮你选 · Agent 推荐");
      if (needle) filterNotes.push(`关键词「${String(state.query).trim()}」`);
      if (activeTagInfo) filterNotes.push(`标签「${activeTagInfo.label}」`);
      const groups = categories.map((category) => ({
        category,
        items: matches.filter((skill) => skill.categoryId === category.id),
      })).filter((group) => group.items.length > 0 && (activeId === "all" || group.category.id === activeId));
      const activeCategory = activeId === "all" ? null : categories.find((c) => c.id === activeId) ?? null;
      const activeTone = activeCategory ? toneFor(catalog, activeCategory.id) : { color: "#4F6EF7", soft: "rgba(79,110,247,.12)" };
      return { categories, visible, hiddenSkills, hiddenCount: hiddenSkills.length, showingRemoved, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible: sourceVisible.length, recommendationActive };
    }

    function invocationLabel(skill: SkillView): string {
      if (skill.userInvocable === false) return "仅 Agent 自动调用";
      if (skill.modelInvocable === false) return "仅用户手动调用";
      return "双向可用";
    }

    function assistantRepliesFromChat(chat: unknown): AssistantReply[] {
      const snapshot = chat && typeof chat === "object" ? chat as { nodes?: { values?: () => unknown } } : null;
      if (!snapshot || !snapshot.nodes || typeof snapshot.nodes.values !== "function") return [];
      let rawNodes: unknown;
      try { rawNodes = snapshot.nodes.values(); } catch (_) { return []; }
      const replies: AssistantReply[] = [];
      for (const raw of Array.from(Array.isArray(rawNodes) ? rawNodes : [])) {
        const node = raw as { kind?: unknown; anchorSeq?: unknown; data?: Record<string, unknown> } | null;
        if (!node || node.kind !== "assistant-step" || !node.data) continue;
        const data = node.data;
        const finalNode = data.finalNode && typeof data.finalNode === "object" ? data.finalNode as Record<string, unknown> : null;
        const rawBlocks = Array.isArray(data.blocks) ? data.blocks : (finalNode && Array.isArray(finalNode.blocks) ? finalNode.blocks : []);
        const blocks = rawBlocks as Array<{ kind?: unknown; text?: unknown }>;
        const text = blocks.filter((block) => block && block.kind === "text" && typeof block.text === "string").map((block) => String(block.text)).join("");
        const hasToolCall = blocks.some((block) => block && block.kind === "tool-call");
        const seq = Number(node.anchorSeq) || Number(finalNode && finalNode.seq) || 0;
        const time = Number(data.time) || Number(finalNode && finalNode.time) || 0;
        replies.push({ seq, time, status: typeof data.status === "string" ? data.status : "", text, hasToolCall });
      }
      replies.sort((a, b) => a.seq - b.seq || a.time - b.time);
      return replies;
    }

    const RECOMMENDATION_CANDIDATE_LIMIT = 10;
    const RECOMMENDATION_STOP_TERMS = new Set([
      "的", "了", "和", "与", "及", "或", "在", "是", "有", "为", "把", "被", "就", "也", "都", "还", "要", "会", "能", "可", "让", "给", "对", "到", "从", "向", "用", "以", "及", "等", "吗", "呢", "吧", "啊", "呀",
      "这个", "那个", "这些", "那些", "一个", "一些", "一下", "一点", "可以", "能够", "应该", "必须", "需要", "进行", "使用", "以及", "然后", "如果", "但是", "而且", "或者", "并且", "因为", "所以", "关于", "对于", "我们", "你们", "他们", "当前", "用户", "问题", "方式", "时候", "已经", "不是", "没有", "通过", "尽量", "更多", "什么", "如何", "怎么", "哪些", "是否", "只是", "还是", "就是", "直接", "真正", "具体", "主要", "相关", "这个", "那个", "能不", "不能",
      "the", "and", "for", "with", "this", "that", "from", "into", "your", "you", "are", "was", "were", "will", "can", "could", "should", "would", "use", "when", "what", "how", "not", "but", "its", "it's", "has", "have", "had", "than", "then", "also", "only", "more", "most", "all", "any", "our", "their", "they", "them", "there", "here",
    ]);
    const RECOMMENDATION_ALIASES: Record<string, string[]> = {
      "上下文": ["上下文", "context"], "提示词": ["提示词", "prompt"], "代码": ["代码", "code"], "测试": ["测试", "test"], "审查": ["审查", "review"], "评审": ["审查", "review"],
      "调试": ["调试", "debug", "根因"], "报错": ["错误", "debug", "bug"], "文档": ["文档", "docs", "readme"], "写作": ["写作", "文档", "writing"], "翻译": ["翻译", "translat"],
      "图表": ["图表", "diagram"], "界面": ["界面", "ui", "genui"], "页面": ["页面", "page", "界面"], "技能": ["技能", "skill"], "插件": ["插件", "plugin"], "安装": ["安装", "install"],
      "训练": ["训练", "train", "finetune"], "模型": ["模型", "model"], "部署": ["部署", "deploy"], "沙箱": ["沙箱", "sandbox"], "搜索": ["搜索", "search"], "记忆": ["记忆", "memory"],
      "知识库": ["知识库", "knowledge"], "视频": ["视频", "video"], "进度": ["进度", "ketchup"], "复盘": ["复盘", "retro"], "交接": ["交接", "handoff"], "计划": ["计划", "plan", "spec", "ticket"],
      "架构": ["架构", "architecture", "design"], "重构": ["重构", "refactor", "design"], "性能": ["性能", "benchmark", "performance"], "安全": ["安全", "acl", "security"], "提交": ["提交", "pr", "commit"], "发布": ["发布", "pr", "badge", "release"],
    };

    function conversationContextText(chat: unknown): string {
      const snapshot = chat && typeof chat === "object" ? chat as { nodes?: { values?: () => unknown } } : null;
      if (!snapshot || !snapshot.nodes || typeof snapshot.nodes.values !== "function") return "";
      let rawNodes: unknown;
      try { rawNodes = snapshot.nodes.values(); } catch (_) { return ""; }
      const blockText = (value: unknown): string => {
        if (typeof value === "string") return value;
        if (!Array.isArray(value)) return "";
        return value.map((raw) => {
          if (typeof raw === "string") return raw;
          const block = raw && typeof raw === "object" ? raw as { type?: unknown; kind?: unknown; text?: unknown } : null;
          return block && (block.type === "text" || block.kind === "text") && typeof block.text === "string" ? block.text : "";
        }).join(" ");
      };
      const messages: Array<{ seq: number; text: string }> = [];
      for (const raw of Array.from(Array.isArray(rawNodes) ? rawNodes : [])) {
        const node = raw as { kind?: unknown; anchorSeq?: unknown; data?: Record<string, unknown> } | null;
        if (!node || !node.data) continue;
        let text = "";
        if (node.kind === "user" || node.kind === "steering" || node.kind === "input-message") {
          text = blockText(node.data.content ?? node.data.text);
        } else if (node.kind === "assistant-step") {
          text = blockText(node.data.blocks);
        } else continue;
        text = text.trim();
        if (!text || text.includes("<skill-hub-picks>") || text.startsWith("你是技能中心的选技能助手")) continue;
        messages.push({ seq: Number(node.anchorSeq) || 0, text: text.slice(0, 1600) });
      }
      return messages.sort((a, b) => a.seq - b.seq).slice(-6).map((message) => message.text).join("\n");
    }

    function collectRecommendationTerms(text: string, weight: number, output: Map<string, number>): void {
      const lower = String(text || "").toLowerCase();
      const add = (term: string, score: number) => {
        if (term.length < 2 || RECOMMENDATION_STOP_TERMS.has(term)) return;
        output.set(term, Math.max(output.get(term) || 0, score));
      };
      for (const match of lower.matchAll(/[a-z0-9][a-z0-9+#._-]{1,}/g)) add(match[0].replace(/[._-]+$/, ""), weight);
      for (const match of lower.matchAll(/[\u3400-\u9fff]{2,}/g)) {
        const segment = match[0];
        for (let index = 0; index < segment.length - 1; index += 1) add(segment.slice(index, index + 2), weight);
        for (const size of [3, 4, 6]) {
          for (let index = 0; index + size <= segment.length; index += 1) add(segment.slice(index, index + size), weight * 0.8);
        }
      }
      for (const [intent, aliases] of Object.entries(RECOMMENDATION_ALIASES)) {
        if (!lower.includes(intent)) continue;
        for (const alias of aliases) add(alias, weight * 1.35);
      }
    }

    function rankRecommendationCandidates(draft: string, catalog: Catalog, chat: unknown, limit: number = RECOMMENDATION_CANDIDATE_LIMIT): string[] {
      const visible = catalog.skills.filter((skill) => !skill.hidden);
      if (!visible.length) return [];
      const context = conversationContextText(chat);
      const terms = new Map<string, number>();
      collectRecommendationTerms(draft, 2.2, terms);
      if (context) collectRecommendationTerms(context, 1, terms);
      if (!terms.size) return [];
      const categoryNames = new Map(catalog.categories.map((category) => [category.id, category.name.toLowerCase()]));
      const query = `${draft || ""}\n${context}`.toLowerCase();
      const scored = visible.map((skill, index) => {
        const title = skill.title.toLowerCase();
        const summary = String(skill.summary || "").toLowerCase();
        const example = String(skill.example || "").toLowerCase();
        const category = categoryNames.get(skill.categoryId) || "";
        let score = 0;
        for (const [term, weight] of terms) {
          let hit = 0;
          if (title.includes(term)) hit = Math.max(hit, 4);
          if (skill.name.toLowerCase().includes(term)) hit = Math.max(hit, 3);
          if (summary.includes(term)) hit = Math.max(hit, 1.8);
          if (example.includes(term)) hit = Math.max(hit, 1.1);
          if (category.includes(term)) hit = Math.max(hit, 0.5);
          score += weight * hit;
        }
        if (skill.name.length >= 2 && query.includes(skill.name.toLowerCase())) score += 25;
        if (skill.title.length >= 2 && query.includes(title)) score += 12;
        return { skill, score, index };
      }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score || (b.skill.usageCount || 0) - (a.skill.usageCount || 0) || a.index - b.index);
      if (!scored.length) return [];
      const target = Math.min(Math.max(1, limit), scored.length);
      const chosen: typeof scored = [];
      const names = new Set<string>();
      const take = (item: typeof scored[number]) => { if (chosen.length < target && !names.has(item.skill.name)) { chosen.push(item); names.add(item.skill.name); } };
      for (const item of scored.slice(0, Math.max(0, target - 2))) take(item);
      const kinds = new Set(chosen.map((item) => item.skill.kind));
      for (const item of scored) { if (!kinds.has(item.skill.kind)) { take(item); kinds.add(item.skill.kind); } }
      for (const item of scored) take(item);
      return chosen.map((item) => item.skill.name);
    }

    function buildRecommendationPrompt(draft: string, catalog: Catalog, avoidNames: readonly string[] = [], candidateNames?: readonly string[]): string {
      const categories = new Map(catalog.categories.map((category) => [category.id, category.name]));
      const allowed = candidateNames ? new Set(candidateNames) : null;
      const candidates = catalog.skills.filter((skill) => !skill.hidden && (!allowed || allowed.has(skill.name)));
      const allowedNames = new Set(candidates.map((skill) => skill.name));
      const directory = candidates.map((skill) => {
        const summary = String(skill.summary || "").replace(/\s+/g, " ").trim().slice(0, 100);
        const sourceLabel = (KIND_TAGS[skill.kind] || KIND_TAGS.installed).label;
        return `- ${skill.name} | ${skill.title} | ${sourceLabel} | ${invocationLabel(skill)} | ${summary}`;
      }).join("\n");
      const draftText = String(draft || "").trim();
      const lines = [
        "你是技能中心选技能助手。只做推荐：不执行任务，不调用技能。请结合当前项目文档（可读，勿改）、对话上下文和输入框草稿，从下面代码预筛的候选中选 1–3 个最直接、最高效、能推进当前任务的技能。具体工具优先；审查/测试流程/规划/复盘/教学/路由等元技能只在明确需要时选，不堆流程。所有来源一视同仁，不合适就少选或让 picks 为空。",
      ];
      const avoid = Array.from(new Set(avoidNames.map((name) => String(name || "").trim()).filter((name) => allowedNames.has(name))));
      if (avoid.length) lines.push(`上一轮推荐（${avoid.join("、")}）用户嫌不够高效，勿原样重复，改推更短链路。`);
      lines.push(
        `输入框草稿：${draftText || "（空，依据对话与项目上下文推断）"}`,
        "候选（name | 标题 | 来源 | 调用方式 | 说明）：",
        directory || "（无候选）",
        "只输出下面格式，不要解释：<skill-hub-picks>{\"summary\":\"≤30字\",\"picks\":[{\"name\":\"候选name\",\"reason\":\"≤25字\"}]}</skill-hub-picks>",
      );
      return lines.join("\n");
    }

    function parseRecommendationReply(text: string, catalog: Catalog | null): { summary: string; picks: SkillPick[]; valid: boolean } | null {
      const source = String(text || "");
      const tagged = Array.from(source.matchAll(/<skill-hub-picks>\s*([\s\S]*?)\s*<\/skill-hub-picks>/gi));
      const fenced = Array.from(source.matchAll(/```(?:skill-hub-picks|skillhub-picks)\s*\r?\n([\s\S]*?)```/gi));
      const block = tagged.length ? tagged[tagged.length - 1]![1] : (fenced.length ? fenced[fenced.length - 1]![1] : undefined);
      if (block === undefined) return null;
      let raw = String(block).trim().replace(/^```(?:json|jsonc)?\s*/i, "").replace(/```\s*$/, "").trim();
      let parsed: unknown;
      try { parsed = JSON.parse(raw); } catch (_) { return { summary: "", picks: [], valid: false }; }
      const root = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null;
      const rawPicks = Array.isArray(parsed) ? parsed : (root && Array.isArray(root.picks) ? root.picks : (root && Array.isArray(root.recommendations) ? root.recommendations : null));
      if (!rawPicks) return { summary: "", picks: [], valid: false };
      const available = (catalog ? catalog.skills : []).filter((skill) => !skill.hidden);
      const byName = new Map(available.map((skill) => [skill.name, skill]));
      const byTitle = new Map(available.map((skill) => [skill.title, skill]));
      const seen = new Set<string>();
      const picks: SkillPick[] = [];
      for (const rawPick of rawPicks) {
        if (picks.length >= 3) break;
        const entry = typeof rawPick === "string" ? { name: rawPick, reason: "" } : (rawPick && typeof rawPick === "object" ? rawPick as Record<string, unknown> : null);
        if (!entry) continue;
        const requested = typeof entry.name === "string" ? entry.name.trim() : "";
        if (!requested) continue;
        const skill = byName.get(requested.replace(/^\/+/, "")) || byTitle.get(requested);
        if (!skill || seen.has(skill.name)) continue;
        seen.add(skill.name);
        const reason = typeof entry.reason === "string" ? entry.reason.replace(/\s+/g, " ").trim().slice(0, 240) : "";
        picks.push({ name: skill.name, reason });
      }
      const summary = root && typeof root.summary === "string" ? root.summary.replace(/\s+/g, " ").trim().slice(0, 400) : "";
      const explicitlyEmpty = rawPicks.length === 0 && summary.length > 0;
      return { summary, picks, valid: picks.length > 0 || explicitlyEmpty };
    }

    function syncRecommendationFromConversation(chat: unknown): void {
      const rec = G.recommendation;
      if (!rec || rec.status !== "waiting") return;
      const replies = assistantRepliesFromChat(chat);
      const fresh = replies.filter((reply) => reply.seq > rec.baselineSeq && (reply.time === 0 || reply.time >= rec.startedAt - 2000));
      const candidateCatalog = G.catalog && rec.candidateNames.length
        ? { ...G.catalog, skills: G.catalog.skills.filter((skill) => rec.candidateNames.includes(skill.name)) }
        : G.catalog;
      let parsedResult: ReturnType<typeof parseRecommendationReply> = null;
      for (const reply of fresh) {
        if (reply.status !== "settled") continue;
        const parsed = parseRecommendationReply(reply.text, candidateCatalog);
        if (parsed) parsedResult = parsed;
      }
      if (parsedResult) {
        if (recommendationTimer) { clearTimeout(recommendationTimer); recommendationTimer = undefined; }
        if (parsedResult.valid) {
          rec.status = "done";
          rec.picks = parsedResult.picks;
          rec.summary = parsedResult.summary;
          rec.error = null;
          rec.active = true;
          G.activeCat = "all";
          G.activeTag = "all";
          G.query = "";
          G.showHidden = false;
        } else {
          rec.status = "error";
          rec.error = "Agent 已回复，但推荐块里的技能名都不在当前目录中，无法应用。请再点一次「帮我选」。";
          rec.active = false;
        }
        return;
      }
      const settled = fresh.filter((reply) => reply.status === "settled" && !reply.hasToolCall && reply.text.trim().length > 0);
      const latest = settled[settled.length - 1];
      if (latest && !/<skill-hub-picks>|```(?:skill-hub-picks|skillhub-picks)/i.test(latest.text)) {
        if (recommendationTimer) { clearTimeout(recommendationTimer); recommendationTimer = undefined; }
        rec.status = "error";
        rec.error = "Agent 已回复，但没有返回约定的推荐格式。请再点一次「帮我选」重试。";
        rec.active = false;
      }
    }

    function clearRecommendation(): void {
      if (recommendationTimer) { clearTimeout(recommendationTimer); recommendationTimer = undefined; }
      G.recommendation = null;
      emit();
    }

    function requestSkillPicks(): void {
      if (G.recommendation?.status === "waiting") return;
      const catalog = G.catalog;
      if (!catalog) { notify("技能目录还在加载，请稍后重试。", "error"); return; }
      const draft = String(G.draft || "").trim() || (G.recommendation?.draftUsed || "");
      const previousPicks = G.recommendation?.status === "done" ? G.recommendation.picks.map((pick) => pick.name) : [];
      const candidateNames = rankRecommendationCandidates(draft, catalog, conversationSnapshot, RECOMMENDATION_CANDIDATE_LIMIT);
      const requestId = (G.recommendation?.requestId || 0) + 1;
      const baselineSeq = assistantRepliesFromChat(conversationSnapshot).reduce((max, reply) => Math.max(max, reply.seq), 0);
      if (!candidateNames.length) {
        if (recommendationTimer) { clearTimeout(recommendationTimer); recommendationTimer = undefined; }
        const hasSignal = Boolean(draft || conversationContextText(conversationSnapshot).trim());
        G.recommendation = {
          status: "done", picks: [], summary: hasSignal ? "代码预筛没有找到与当前上下文明显匹配的技能，这次没有调用 Agent，节省了上下文。可以补充更具体的需求或查看全部技能。" : "输入框为空，对话上下文也不足以判断需求，这次没有调用 Agent。先写下你想做的事再点「帮我选」。", error: null,
          baselineSeq, startedAt: Date.now(), requestId, active: true, draftUsed: draft, candidateNames: [], candidateCount: 0,
        };
        G.activeCat = "all"; G.activeTag = "all"; G.query = ""; G.showHidden = false;
        emit();
        return;
      }
      const actions = G.composerActions;
      if (!actions || typeof actions.setDraft !== "function") { notify("当前输入框不可用，无法把请求发给 Agent。", "error"); return; }
      const prompt = buildRecommendationPrompt(draft, catalog, previousPicks, candidateNames);
      const state: RecommendationState = { status: "waiting", picks: [], summary: "", error: null, baselineSeq, startedAt: Date.now(), requestId, active: false, draftUsed: draft, candidateNames, candidateCount: candidateNames.length };
      G.recommendation = state;
      if (recommendationTimer) { clearTimeout(recommendationTimer); recommendationTimer = undefined; }
      try {
        actions.setDraft(prompt);
        actions.persistDraft?.();
      } catch (error) {
        state.status = "error";
        state.error = "无法把请求写进输入框：" + (error instanceof Error ? error.message : "未知错误");
        emit();
        return;
      }
      if (typeof actions.submit !== "function") {
        G.recommendation = null;
        notify("选技能请求已放进输入框，请按 Enter 发送给 Agent。", "info");
        emit();
        return;
      }
      try {
        actions.submit();
      } catch (error) {
        state.status = "error";
        state.error = "无法把请求发给当前会话：" + (error instanceof Error ? error.message : "未知错误");
        emit();
        return;
      }
      recommendationTimer = setTimeout(() => {
        const current = G.recommendation;
        if (current && current.requestId === requestId && current.status === "waiting") {
          current.status = "error";
          current.error = "等待 Agent 回复超时。请确认当前会话没有被阻塞，再点一次「帮我选」。";
          current.active = false;
          emit();
        }
      }, 120000);
      emit();
    }

    function centerPanel(viewWidth: number, viewHeight: number): PanelPosition {
      const width = Math.max(0, Math.min(900, viewWidth - 16));
      const height = Math.max(0, Math.min(640, viewHeight - 24));
      return { left: (viewWidth - width) / 2, bottom: (viewHeight - height) / 2, width, height };
    }

    function useCenteredPosition(active: boolean): PanelPosition | null {
      const [pos, setPos] = useState<PanelPosition | null>(null);
      useLayoutEffect(() => {
        if (!active) { setPos(null); return undefined; }
        let frame: number | null = null;
        const compute = () => {
          try {
            const vw = document.documentElement.clientWidth || window.innerWidth;
            const vh = document.documentElement.clientHeight || window.innerHeight;
            setPos(centerPanel(vw, vh));
          } catch (_) {
            setPos(centerPanel(window.innerWidth, window.innerHeight));
          }
        };
        compute();
        const schedule = () => { if (frame === null) frame = requestAnimationFrame(() => { frame = null; compute(); }); };
        window.addEventListener("resize", schedule);
        return () => {
          window.removeEventListener("resize", schedule);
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
      let chatSnapshot: unknown = null;
      try {
        if (typeof props.useConversation === "function") chatSnapshot = props.useConversation((state: any) => {
          try { return state && state.views && typeof state.views.get === "function" ? state.views.get("chat") : null; } catch (_) { return null; }
        });
      } catch (_) { chatSnapshot = null; }
      conversationSnapshot = chatSnapshot || null;
      syncRecommendationFromConversation(chatSnapshot);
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
      const pos = useCenteredPosition(open);
      const busyRef = useRef(false);
      const [busy, setBusy] = useState(false);
      useEffect(() => {
        if (!open) return undefined;
        const onKey = (event: KeyboardEvent) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          if (G.editor) requestLeaveEditor(); else closePicker();
        };
        const onDown = (event: MouseEvent) => {
          const target = event.target as Element | null;
          if (target && target.closest && (target.closest("[data-dsh-skill-hub-picker]") || target.closest("[data-dsh-skill-hub-entry]"))) return;
          requestClosePicker();
        };
        document.addEventListener("keydown", onKey, true);
        document.addEventListener("pointerdown", onDown, true);
        return () => {
          document.removeEventListener("keydown", onKey, true);
          document.removeEventListener("pointerdown", onDown, true);
        };
      }, [open]);
      if (!open) return null;
      if (g.editor) {
        const editorPanel = h("div", {
          className: "skh-root skh-picker skh-editor-panel", role: "dialog", "aria-label": "编辑技能", "aria-modal": "true",
          "data-dsh-skill-hub-picker": "", "data-dsh-skill-hub-editor": "",
          style: pos ? { left: pos.left, bottom: pos.bottom, width: pos.width, height: pos.height } : { left: 0, bottom: 0, width: 900, height: 640, visibility: "hidden" },
        },
          h(SkillEditor, {
            session: g.editor,
            onBack: requestLeaveEditor,
            onRetry: retryEditor,
            onChangeContent: changeEditorContent,
            onMetaChange: changeEditorMeta,
            onModeChange: changeEditorMode,
            onTranslate: (field: EditorTranslateField) => { void translateEditorField(field); },
            onSelectFile: selectEditorFile,
            onSave: () => { void saveEditor(); },
            onContinue: continueEditing,
            onDiscard: discardEditing,
          }),
          h(Toast, null));
        return h(Portal, null, editorPanel);
      }

      const catalog = g.catalog;
      const { categories, visible, hiddenSkills, hiddenCount, showingRemoved, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible, recommendationActive } = browseModel(catalog, g);
      const pageSize = showingRemoved ? hiddenCount : totalVisible;
      const hasFilter = Boolean(needle) || activeId !== "all" || activeTag !== "all" || recommendationActive;
      const resetFilters = () => {
        G.query = ""; G.activeCat = "all"; G.activeTag = "all";
        if (G.recommendation?.active) clearRecommendation(); else emit();
      };
      const toggleRemoved = () => { G.showHidden = !G.showHidden; G.activeCat = "all"; G.activeTag = "all"; emit(); };

      async function runAction(key: string, path: string, body: unknown, success?: string, after?: () => void): Promise<void> {
        if (busyRef.current) return;
        busyRef.current = true;
        setBusy(true);
        try {
          await api(path, body);
          await reloadCatalog({ force: true });
          if (after) after();
          if (success) notify(success);
          else emit();
        } catch (err) {
          notify(err instanceof Error ? err.message : String(err), "error");
        } finally {
          busyRef.current = false;
          setBusy(false);
        }
      }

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
        h("button", { type: "button", className: "skh-iconbtn skh-picker-close", "aria-label": "关闭技能中心", onClick: requestClosePicker }, h(Icon, { name: "x", size: 17 })));

      let tagbar: any = null;
      if (catalog && !g.showHidden) {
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
          tagButtons.push(h("button", { type: "button", className: "skh-filterclear", onClick: resetFilters }, "清空筛选"));
        }
        const picking = g.recommendation?.status === "waiting";
        tagbar = h("div", { className: "skh-tagbar", role: "group", "aria-label": "按标签筛选技能" },
          h("span", { className: "skh-tagbar-label" }, "标签筛选"),
          h("div", { className: "skh-tagfilters" }, tagButtons),
          h("button", {
            type: "button", className: "skh-pickbtn" + (picking ? " is-busy" : ""), disabled: g.loading || picking,
            title: "让 Agent 结合项目文档、对话上下文和输入框草稿，挑出当前最合适的技能",
            "aria-label": "帮我选技能", "data-skh-action": "ai-pick", onClick: requestSkillPicks,
          },
            h(Icon, { name: picking ? "clock" : "sparkles", size: 14 }),
            h("span", null, picking ? "正在分析…" : g.recommendation?.status === "done" ? "重新帮我选" : "帮我选")));
      }

      let recommendationBar: any = null;
      if (catalog && !g.showHidden && g.recommendation) {
        const rec = g.recommendation;
        if (rec.status === "waiting") {
          recommendationBar = h("div", { className: "skh-recbar is-waiting", role: "status", "data-skh-recommendation": "waiting" },
            h("span", { className: "skh-spinner" }),
            h("div", { className: "skh-recbar-text" },
              h("strong", null, `代码已预筛 ${rec.candidateCount} 个候选，Agent 正在决定最值得的 1–3 个…`),
              h("span", null, `本地代码先从 ${catalog.skills.filter((skill) => !skill.hidden).length} 个可用技能与对话上下文中召回并压缩候选，只把精简列表发给当前会话；完整目录不会进入上下文。`)));
        } else if (rec.status === "error") {
          recommendationBar = h("div", { className: "skh-recbar is-error", role: "alert", "data-skh-recommendation": "error" },
            h("span", { className: "skh-recbar-icon" }, h(Icon, { name: "alert", size: 15 })),
            h("div", { className: "skh-recbar-text" },
              h("strong", null, "这次没能完成挑选"),
              h("span", null, rec.error || "请稍后重试。")),
            h("div", { className: "skh-recbar-actions" },
              h("button", { type: "button", className: "skh-recbtn is-primary", "data-skh-action": "pick-retry", onClick: requestSkillPicks }, h(Icon, { name: "refresh", size: 13 }), "重试"),
              h("button", { type: "button", className: "skh-recbtn", "data-skh-action": "pick-clear", onClick: clearRecommendation }, "收起")));
        } else if (rec.status === "done") {
          recommendationBar = h("div", { className: "skh-recbar is-done", role: "status", "data-skh-recommendation": "done" },
            h("span", { className: "skh-recbar-icon" }, h(Icon, { name: "sparkles", size: 15 })),
            h("div", { className: "skh-recbar-text" },
              h("strong", null, rec.picks.length ? `Agent 为你挑了 ${rec.picks.length} 个技能` : "现有技能里没有特别匹配的"),
              h("span", null, rec.summary || (rec.picks.length ? "已按当前项目、上下文与输入框内容筛出最相关的技能。" : "Agent 看完全部来源的技能后认为没有足够匹配的项，可以查看全部技能手动挑选。"))),
            h("div", { className: "skh-recbar-actions" },
              h("button", { type: "button", className: "skh-recbtn", "data-skh-action": "pick-all", onClick: clearRecommendation }, "查看全部技能"),
              h("button", { type: "button", className: "skh-recbtn is-primary", "data-skh-action": "pick-again", onClick: requestSkillPicks }, h(Icon, { name: "refresh", size: 13 }), "重新帮我选")));
        }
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
      } else if (!catalog) {
        body = h("div", { className: "skh-center skh-loading" }, h("div", { className: "skh-spinner" }), h("strong", null, "正在整理技能…"));
      } else {
        const asideCategories = showingRemoved
          ? categories.map((category) => ({ ...category, count: hiddenSkills.filter((skill) => skill.categoryId === category.id).length })).filter((category) => category.count > 0)
          : categories.filter((category) => category.visibleCount > 0);
        const aside = h("aside", { className: "skh-p-aside" },
          h("div", { className: "skh-side-label" }, showingRemoved ? "已卸载的技能" : "按使用场景浏览"),
          h("button", {
            type: "button", className: "skh-catbtn" + (activeId === "all" ? " is-active" : ""),
            style: { "--skh-cat": "#4F6EF7", "--skh-cat-soft": "rgba(79,110,247,.12)" },
            onClick: () => { G.activeCat = "all"; emit(); },
          },
            h("span", { className: "skh-catbtn-icon" }, h(Icon, { name: showingRemoved ? "undo" : "layers", size: 16 })),
            h("span", { className: "skh-catbtn-name" }, showingRemoved ? "全部已卸载" : "全部技能"),
            h("span", { className: "skh-catbtn-count" }, pageSize)),
          asideCategories.map((category) => {
            const tone = toneFor(catalog, category.id);
            return h("button", {
              key: category.id, type: "button", className: "skh-catbtn" + (activeId === category.id ? " is-active" : ""),
              style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft },
              onClick: () => { G.activeCat = category.id; emit(); },
            },
              h("span", { className: "skh-catbtn-icon" }, h(Icon, { name: category.icon, size: 16 })),
              h("span", { className: "skh-catbtn-name" }, category.name),
              h("span", { className: "skh-catbtn-count" }, showingRemoved ? category.count : category.visibleCount));
          }),
          h("div", { className: "skh-aside-tip" },
            h("span", { className: "skh-aside-tip-icon" }, h(Icon, { name: "mouse", size: 16 })),
            h("span", null, "点一下卡片，把 ", h("code", null, "/命令"), " 插到输入框光标处，再补上你的任务就行。")));

        const heading = showingRemoved
          ? h("span", { className: "skh-main-titlewrap" },
              h("span", { className: "skh-main-icon skh-main-icon-removed" }, h(Icon, { name: "undo", size: 18 })),
              h("span", null, h("strong", null, "已卸载的技能"), h("small", null, filterNotes.length ? filterNotes.join(" · ") : "只是从这里收起，技能和文件都还在；随时可以恢复。")))
          : activeCategory
            ? h("span", { className: "skh-main-titlewrap" },
                h("span", { className: "skh-main-icon", style: { color: activeTone.color, background: activeTone.soft } }, h(Icon, { name: activeCategory.icon, size: 19 })),
                h("span", null, h("strong", null, activeCategory.name), h("small", null, filterNotes.length ? filterNotes.join(" · ") : (activeCategory.description || "这个场景下的技能"))))
            : h("span", { className: "skh-main-titlewrap" },
                h("span", { className: "skh-main-icon skh-main-icon-all" }, h(Icon, { name: "hub", size: 19 })),
                h("span", null, h("strong", null, filterNotes.length ? `找到 ${matches.length} 个相关技能` : "全部技能，按场景排好"), h("small", null, filterNotes.length ? filterNotes.join(" · ") : "选一个最贴近眼下任务的，不用记命令名")));
        const mainHead = h("div", { className: "skh-main-head" },
          heading,
          h("div", { className: "skh-main-actions" },
            h("span", { className: "skh-main-meta" }, g.loading ? "正在刷新…" : showingRemoved ? `${matches.length} 个可恢复` : `${matches.length} 个可用`),
            hiddenCount > 0 || showingRemoved
              ? h("button", { type: "button", className: "skh-hidden-toggle" + (showingRemoved ? " is-active" : ""), "aria-pressed": showingRemoved, onClick: toggleRemoved },
                  h(Icon, { name: showingRemoved ? "undo" : "trash", size: 13 }), showingRemoved ? "返回技能" : `已卸载 ${hiddenCount}`)
              : null));

        let content: any;
        const noRecommendationPick = recommendationActive && g.recommendation?.picks.length === 0;
        if (!matches.length) {
          content = h("div", { className: "skh-center skh-empty" },
            h("span", { className: "skh-empty-art" }, h(Icon, { name: showingRemoved ? "undo" : noRecommendationPick ? "sparkles" : "search", size: 28 })),
            h("strong", null, showingRemoved ? "这里没有已卸载的技能" : noRecommendationPick ? "现有技能都不太匹配当前需求" : filterNotes.length ? "没有同时符合这些条件的技能" : (activeId !== "all" ? "这个场景暂时还没有可见技能" : "没有找到匹配的技能")),
            h("span", null, showingRemoved ? "换个关键词或分类看看；恢复后会回到对应的场景里。" : noRecommendationPick ? (g.recommendation?.summary || "Agent 看完全部来源的技能后没有找到足够匹配的项，可以查看全部技能手动挑选。") : "可以换个关键词、标签或场景，或到“已卸载”里恢复技能。"),
            hasFilter ? h("button", { type: "button", className: "skh-btn", onClick: resetFilters }, h(Icon, { name: "refresh", size: 15 }), noRecommendationPick ? "查看全部技能" : "清空筛选") : null);
        } else {
          content = groups.map((group) => {
            const groupTone = toneFor(catalog, group.category.id);
            return h("section", { key: group.category.id, className: "skh-group" },
              h("div", { className: "skh-group-head" },
                h("span", { className: "skh-group-dot", style: { background: groupTone.color } }),
                h("strong", null, group.category.name),
                h("span", { className: "skh-group-count" }, group.items.length),
                group.category.description ? h("small", null, group.category.description) : null),
              h("div", { className: "skh-cards" }, group.items.map((skill, index) => {
                const skillTone = toneFor(catalog, skill.categoryId);
                const label = skill.title;
                const pickIndex = recommendationActive && g.recommendation ? g.recommendation.picks.findIndex((pick) => pick.name === skill.name) : -1;
                const recommendation = pickIndex >= 0 && g.recommendation ? { rank: pickIndex + 1, reason: g.recommendation.picks[pickIndex]!.reason } : null;
                return h(SkillCard, {
                  key: skill.name, skill, category: group.category, categories: catalog.categories, tone: skillTone, busy: busy || g.loading, recommendation,
                  canMoveUp: index > 0, canMoveDown: index < group.items.length - 1,
                  onPick: () => chooseSkill(skill),
                  onEdit: () => openEditor(skill),
                  onMove: (direction: -1 | 1) => {
                    const neighbor = group.items[index + direction];
                    if (neighbor) void runAction("move:" + skill.name, "/skill/reorder", { name: skill.name, target: neighbor.name });
                  },
                  onCategory: (categoryId: string) => {
                    if (categoryId === skill.categoryId) return;
                    const target = catalog.categories.find((item) => item.id === categoryId);
                    void runAction("category:" + skill.name, "/skill/update", { name: skill.name, patch: { categoryId } }, `已移到「${target ? target.name : categoryId}」`);
                  },
                  onRemove: () => {
                    void runAction("remove:" + skill.name, "/skill/update", { name: skill.name, patch: { hidden: true } }, `已卸载「${label}」，可在“已卸载”中恢复`);
                  },
                  onRestore: () => {
                    const leaving = showingRemoved && hiddenCount === 1;
                    void runAction("restore:" + skill.name, "/skill/update", { name: skill.name, patch: { hidden: false } }, `已恢复「${label}」`, () => {
                      if (leaving) { G.showHidden = false; G.activeCat = "all"; G.activeTag = "all"; }
                    });
                  },
                });
              })));
          });
        }
        body = h("div", { className: "skh-p-body" }, aside, h("main", { className: "skh-p-main" }, mainHead, h("div", { className: "skh-p-scroll" }, content)));
      }

      const panel = h("div", {
        className: "skh-root skh-picker", role: "dialog", "aria-label": "技能中心", "data-dsh-skill-hub-picker": "",
        style: pos ? { left: pos.left, bottom: pos.bottom, width: pos.width, height: pos.height } : { left: 0, bottom: 0, width: 900, height: 640, visibility: "hidden" },
      }, header, tagbar, recommendationBar, catalog ? body : h("div", { className: "skh-p-onlybody" }, body), h(Toast, null));
      return h(Portal, null, panel);
    }

    interface EditorTreeNode { name: string; path: string; directory: boolean; file?: SkillFileEntry; children: EditorTreeNode[]; }

    function buildEditorTree(files: SkillFileEntry[]): EditorTreeNode[] {
      const roots: EditorTreeNode[] = [];
      const directories = new Map<string, EditorTreeNode>();
      const ensureDirectory = (directoryPath: string): EditorTreeNode => {
        const existing = directories.get(directoryPath);
        if (existing) return existing;
        const name = directoryPath.split("/").pop() || directoryPath;
        const node: EditorTreeNode = { name, path: directoryPath, directory: true, children: [] };
        directories.set(directoryPath, node);
        const parentPath = directoryPath.includes("/") ? directoryPath.slice(0, directoryPath.lastIndexOf("/")) : "";
        (parentPath ? ensureDirectory(parentPath).children : roots).push(node);
        return node;
      };
      for (const entry of files) {
        if (entry.type === "directory") { ensureDirectory(entry.path); continue; }
        const node: EditorTreeNode = { name: entry.path.split("/").pop() || entry.path, path: entry.path, directory: false, file: entry, children: [] };
        const parentPath = entry.path.includes("/") ? entry.path.slice(0, entry.path.lastIndexOf("/")) : "";
        (parentPath ? ensureDirectory(parentPath).children : roots).push(node);
      }
      const order = (nodes: EditorTreeNode[]): void => {
        nodes.sort((a, b) => Number(b.directory) - Number(a.directory) || a.name.localeCompare(b.name, "en"));
        for (const node of nodes) if (node.directory) order(node.children);
      };
      order(roots);
      return roots;
    }

    function formatFileSize(bytes: number): string {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
      return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    }

    function editorFileIcon(filePath: string): string {
      const lower = filePath.toLowerCase();
      if (/\.(md|markdown|mdx|txt|rst)$/.test(lower)) return "file";
      if (/\.(js|ts|tsx|jsx|mjs|cjs|py|sh|bash|ps1|go|rs|java|rb|php|css|html|xml|sql)$/.test(lower)) return "code";
      if (/\.(json|ya?ml|toml|ini|env)$/.test(lower)) return "sliders";
      return "file";
    }

    function editorProseFile(filePath: string): boolean {
      return /\.(md|markdown|mdx|txt|rst)$/i.test(filePath);
    }

    function SkillEditor(props: { session: EditorSession } & EditorHandlers) {
      const s = props.session;
      const dirty = editorDirty(s);
      const busy = editorBusy(s);
      const structuredMeta = s.main && s.mode === "structured" ? s.metadata : null;
      const descriptionLength = structuredMeta ? [...structuredMeta.description.trim()].length : 0;
      const whenLength = structuredMeta ? [...structuredMeta.whenToUse.trim()].length : 0;
      const descriptionProblem = structuredMeta ? (!structuredMeta.description.trim() ? "技能描述不能为空。" : descriptionLength > 1024 ? "技能描述不能超过 1024 个字符。" : null) : null;
      const whenProblem = structuredMeta && whenLength > 1024 ? "补充适用时机不能超过 1024 个字符。" : null;
      const invocationProblem = structuredMeta && !structuredMeta.modelInvocable && !structuredMeta.userInvocable ? "至少要保留一种调用方式。" : null;
      const validationProblem = descriptionProblem || whenProblem || invocationProblem;
      const canSave = dirty && !busy && !s.loading && !validationProblem;
      const rootName = s.root ? s.root.split(/[\\/]/).filter(Boolean).pop() || s.root : null;
      const activeLabel = s.main ? s.file : s.file;
      const fileCount = s.files.filter(item => item.type === "file").length;
      const modeSwitch = s.main && s.metadata ? h("div", { className: "skh-mode-switch", role: "tablist", "aria-label": "编辑模式" },
        h("button", { type: "button", role: "tab", "aria-selected": s.mode === "structured", className: "skh-mode-btn" + (s.mode === "structured" ? " is-active" : ""), "data-skh-action": "mode-structured", disabled: busy || s.loading || (s.mode !== "structured" && dirty), title: s.mode !== "structured" && dirty ? "先保存或放弃当前修改再切换模式" : "按字段结构化编辑", onClick: () => props.onModeChange("structured") },
          h(Icon, { name: "sliders", size: 13 }), "结构化"),
        h("button", { type: "button", role: "tab", "aria-selected": s.mode === "raw", className: "skh-mode-btn" + (s.mode === "raw" ? " is-active" : ""), "data-skh-action": "mode-raw", disabled: busy || s.loading || (s.mode !== "raw" && dirty), title: s.mode !== "raw" && dirty ? "先保存或放弃当前修改再切换模式" : "直接编辑整个 Markdown 原文", onClick: () => props.onModeChange("raw") },
          h(Icon, { name: "pencil", size: 13 }), "原文")) : null;
      const head = h("div", { className: "skh-editor-head" },
        h("button", { type: "button", className: "skh-btn skh-editor-back", disabled: busy || s.loading, title: "返回技能列表", "data-skh-action": "back", onClick: props.onBack },
          h(Icon, { name: "back", size: 15 }), "返回技能"),
        h("div", { className: "skh-editor-title" },
          h("strong", null, `编辑「${s.title}」`),
          h("small", { title: s.path || s.command }, s.path ? `${rootName ? rootName + "/" : ""}${s.file}` : s.command)),
        modeSwitch,
        h("div", { className: "skh-editor-actions" },
          h("button", { type: "button", className: "skh-btn skh-btn-primary", disabled: !canSave, title: validationProblem || (dirty ? "保存到磁盘（Ctrl+S）" : "还没有修改"), "aria-label": `保存技能「${s.title}」`, "data-skh-action": "save", onClick: props.onSave },
            h(Icon, { name: s.saving ? "clock" : "check", size: 15 }), s.saving ? "正在保存…" : "保存修改")));
      if (s.loading) {
        return h("div", { className: "skh-editor", "data-skh-editor": "" }, head,
          h("div", { className: "skh-center skh-loading" }, h("div", { className: "skh-spinner" }), h("strong", null, "正在打开技能文件…"), h("span", null, "读取技能内容与文件结构")));
      }
      if (s.loadError) {
        return h("div", { className: "skh-editor", "data-skh-editor": "" }, head,
          h("div", { className: "skh-center skh-error" },
            h("span", { className: "skh-error-icon" }, h(Icon, { name: "alert", size: 26 })),
            h("strong", null, "暂时打不开这个技能"),
            h("span", null, s.loadError),
            h("button", { type: "button", className: "skh-btn", "data-skh-action": "retry", onClick: props.onRetry }, h(Icon, { name: "refresh", size: 15 }), "重新读取")));
      }
      const alert = s.saveError ? h("div", { className: "skh-editor-alert", role: "alert" }, h(Icon, { name: "alert", size: 15 }), h("span", null, s.saveError)) : null;
      const confirming = s.confirmLeave || Boolean(s.confirmSwitchFile);
      const confirm = confirming ? h("div", { className: "skh-editor-confirm", role: "alertdialog", "aria-label": "有未保存的修改" },
        h("span", null, s.confirmSwitchFile ? `当前文件有未保存的修改，切换到「${s.confirmSwitchFile}」后会丢失。` : "有未保存的修改，放弃后会恢复为磁盘上的内容。"),
        h("span", { className: "skh-editor-confirm-actions" },
          h("button", { type: "button", className: "skh-btn", "data-skh-action": "continue", onClick: props.onContinue }, "继续编辑"),
          h("button", { type: "button", className: "skh-btn skh-btn-danger", "data-skh-action": "discard", onClick: props.onDiscard }, s.confirmSwitchFile ? "放弃并切换" : "放弃修改"))) : null;
      const translateButton = (field: EditorTranslateField, text: string, label: string) => h("button", {
        type: "button", className: "skh-mini-btn", "data-skh-action": "translate-" + field, disabled: busy || !text.trim(),
        title: `把${label}发送到翻译服务并替换为简体中文（不会自动保存）`, onClick: () => props.onTranslate(field),
      }, h(Icon, { name: s.translating === field ? "clock" : "languages", size: 13 }), s.translating === field ? "正在翻译…" : "译成简体中文");
      const renderTree = (nodes: EditorTreeNode[], depth: number): any[] => nodes.map(node => {
        const paddingLeft = `${8 + depth * 13}px`;
        if (node.directory) {
          return h("div", { key: "d:" + node.path, className: "skh-tree-group" },
            h("div", { className: "skh-tree-row is-dir", style: { paddingLeft } }, h(Icon, { name: "folder", size: 13 }), h("span", { className: "skh-tree-label", title: node.path }, node.name)),
            renderTree(node.children, depth + 1));
        }
        const entry = node.file!;
        const active = entry.path === s.file;
        return h("button", {
          key: "f:" + entry.path, type: "button", className: "skh-tree-row is-file" + (active ? " is-active" : "") + (entry.main ? " is-main" : ""), style: { paddingLeft },
          disabled: busy || !entry.editable || active, title: entry.editable ? entry.path : (entry.reason || entry.path),
          "data-skh-file": entry.path, "data-skh-action": "file", onClick: () => props.onSelectFile(entry.path),
        }, h(Icon, { name: editorFileIcon(entry.path), size: 13 }), h("span", { className: "skh-tree-label" }, node.name), entry.main ? h("em", { className: "skh-tree-badge" }, "主") : null, entry.editable ? null : h("span", { className: "skh-tree-lock" }, "只读"));
      });
      const tree = h("aside", { className: "skh-editor-files", "data-skh-file-tree": "" },
        h("div", { className: "skh-editor-files-head" }, h(Icon, { name: "folder", size: 14 }), h("strong", null, "技能文件"), h("span", null, `${fileCount} 个文件`)),
        h("div", { className: "skh-editor-tree" }, renderTree(buildEditorTree(s.files), 0)),
        s.filesTruncated ? h("div", { className: "skh-editor-files-note" }, "文件较多，只显示前 500 项。") : null,
        h("div", { className: "skh-editor-files-note" }, "保存与翻译只作用于当前打开的文件。"));
      let work: any;
      const saveOnKey = (event: any): void => {
        if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === "s") {
          event.preventDefault();
          if (canSave) props.onSave();
        }
      };
      if (structuredMeta) {
        const bodyLines = structuredMeta.body ? structuredMeta.body.split(/\r?\n/).length : 0;
        const fieldAlert = validationProblem && dirty ? h("div", { className: "skh-field-warn", role: "status" }, h(Icon, { name: "alert", size: 13 }), h("span", null, validationProblem)) : null;
        work = h("div", { className: "skh-editor-work", "data-skh-editor-mode": "structured" },
          alert, confirm, fieldAlert,
          h("div", { className: "skh-form" },
            h("section", { className: "skh-field", "data-skh-field": "description" },
              h("div", { className: "skh-field-head" }, h("label", { className: "skh-field-label" }, "技能描述"), h("span", { className: "skh-form-meta" }, `${descriptionLength} / 1024`), translateButton("description", structuredMeta.description, "技能描述")),
              h("textarea", { className: "skh-input skh-desc-input", rows: 4, value: structuredMeta.description, spellCheck: false, disabled: busy, "aria-label": "技能描述", "data-skh-meta-input": "description", onChange: (event: any) => props.onMetaChange({ description: String(event.target.value) }), onKeyDown: saveOnKey }),
              h("small", { className: "skh-field-hint" }, "这是代理启动时唯一常驻加载的说明：用第三人称写清「做什么 + 什么时候用」，并带上用户会说的关键词。")),
            h("section", { className: "skh-field", "data-skh-field": "whenToUse" },
              h("div", { className: "skh-field-head" }, h("label", { className: "skh-field-label" }, "补充适用时机（可选）"), h("span", { className: "skh-form-meta" }, `${whenLength} / 1024`), translateButton("whenToUse", structuredMeta.whenToUse, "补充适用时机")),
              h("textarea", { className: "skh-input", rows: 2, value: structuredMeta.whenToUse, spellCheck: false, disabled: busy, placeholder: "例如：用户说……、需要……时使用；不适用于……", "aria-label": "补充适用时机", "data-skh-meta-input": "whenToUse", onChange: (event: any) => props.onMetaChange({ whenToUse: String(event.target.value) }), onKeyDown: saveOnKey }),
              h("small", { className: "skh-field-hint" }, "写入 DSH 支持的 whenToUse 属性；如果描述里已经写清触发条件，可以留空。")),
            h("section", { className: "skh-field", "data-skh-field": "invocation" },
              h("div", { className: "skh-field-head" }, h("span", { className: "skh-field-label" }, "调用方式"), h("span", { className: "skh-form-meta" }, "至少保留一种")),
              h("div", { className: "skh-invoke-grid" },
                h("label", { className: "skh-toggle-card" + (structuredMeta.modelInvocable ? " is-on" : "") },
                  h("input", { type: "checkbox", checked: structuredMeta.modelInvocable, disabled: busy, "data-skh-meta-toggle": "modelInvocable", onChange: (event: any) => props.onMetaChange({ modelInvocable: Boolean(event.target.checked) }) }),
                  h("span", { className: "skh-toggle-text" }, h("strong", null, "Agent 主动调用"), h("small", null, "描述匹配时，代理可以自己加载这个技能。关闭会写入 disable-model-invocation: true，只能由用户手动触发。"))),
                h("label", { className: "skh-toggle-card" + (structuredMeta.userInvocable ? " is-on" : "") },
                  h("input", { type: "checkbox", checked: structuredMeta.userInvocable, disabled: busy, "data-skh-meta-toggle": "userInvocable", onChange: (event: any) => props.onMetaChange({ userInvocable: Boolean(event.target.checked) }) }),
                  h("span", { className: "skh-toggle-text" }, h("strong", null, "用户主动调用"), h("small", null, "可以在输入框用 /命令 或从技能中心调用。关闭会写入 user-invocable: false，只留给代理自动使用。")))),
              h("small", { className: "skh-field-hint" }, "两个都开：双方都可用。只关 Agent：纯手动命令。只关用户：仅代理自动使用。保存后立即影响 DSH 技能目录。")),
            h("section", { className: "skh-field skh-field-body", "data-skh-field": "body" },
              h("div", { className: "skh-field-head" }, h("label", { className: "skh-field-label" }, "指令正文"), h("span", { className: "skh-form-meta" }, `${bodyLines} 行 · ${structuredMeta.body.length} 字符`), translateButton("body", structuredMeta.body, "指令正文")),
              h("textarea", { className: "skh-input skh-body-input", value: structuredMeta.body, spellCheck: false, disabled: busy, "aria-label": "指令正文", "data-skh-meta-input": "body", onChange: (event: any) => props.onMetaChange({ body: String(event.target.value) }), onKeyDown: saveOnKey }),
              h("small", { className: "skh-field-hint" }, "正文只在技能激活后加载。细节放 references/，模板放 assets/，确定性脚本放 scripts/；主文件建议控制在 500 行以内。")),
            s.otherFields.length ? h("details", { className: "skh-other-fields" },
              h("summary", null, `其他属性（${s.otherFields.length}）· 原样保留，切到原文可编辑`),
              s.otherFields.map(field => h("div", { key: field.key, className: "skh-other-row" }, h("code", null, field.key), h("span", null, field.preview)))) : null),
          h("div", { className: "skh-editor-status" },
            h("span", { className: dirty ? "is-dirty" : "" }, s.saving ? "正在写入文件…" : s.translating ? "正在翻译…" : validationProblem ? validationProblem : dirty ? "有未保存的修改 · Ctrl+S 保存" : "与磁盘内容一致"),
            h("span", null, `正文 ${structuredMeta.body.length} 字符`)));
      } else {
        const canTranslateFile = !s.main && editorProseFile(s.file);
        const rawToolbar = h("div", { className: "skh-raw-toolbar" },
          h("span", { className: "skh-raw-file" }, h(Icon, { name: editorFileIcon(s.file), size: 13 }), s.file, s.main ? h("em", { className: "skh-tree-badge" }, "主") : null),
          canTranslateFile ? translateButton("content", s.content, "当前文件") : null);
        work = h("div", { className: "skh-editor-work", "data-skh-editor-mode": "raw" },
          alert, confirm,
          h("div", { className: "skh-editor-hint" }, s.main
            ? "原文模式直接编辑整个 Markdown 文件：顶部两道 --- 之间是 YAML 属性（name 与 description 必填，name 不能修改），下面是正文。切回结构化模式可按字段修改并使用翻译。"
            : `正在查看 ${s.file} 原文。保存会直接写回这个文件${canTranslateFile ? "；可以先把内容译成简体中文再检查保存" : "；代码与配置文件不提供整文件翻译"}。`),
          rawToolbar,
          h("textarea", {
            className: "skh-editor-text", value: s.content, spellCheck: false, disabled: busy, autoFocus: true,
            "aria-label": s.main ? `编辑「${s.title}」的 SKILL.md 原文` : `编辑「${s.title}」的 ${s.file} 原文`, "data-skh-editor-input": "",
            onChange: (event: any) => props.onChangeContent(String(event.target.value)),
            onKeyDown: (event: any) => {
              if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === "s") {
                event.preventDefault();
                if (canSave) props.onSave();
              }
            },
          }),
          h("div", { className: "skh-editor-status" },
            h("span", { className: dirty ? "is-dirty" : "" }, s.saving ? "正在写入文件…" : s.translating ? "正在翻译当前文件…" : dirty ? "有未保存的修改 · Ctrl+S 保存" : "与磁盘内容一致"),
            h("span", null, `${s.content.length} 个字符`)));
      }
      return h("div", { className: "skh-editor", "data-skh-editor": "" }, head, h("div", { className: "skh-editor-main" }, tree, work));
    }

    function SkillCard(props: SkillCardProps) {
      const { skill, category, categories, tone, busy } = props;
      const internal = skill.userInvocable === false;
      const disabled = internal || skill.hidden;
      const kindTag = KIND_TAGS[skill.kind] || KIND_TAGS.installed;
      const example = String(skill.example || "").trim();
      const recommendation = props.recommendation || null;
      const cardLabel = `${skill.title}，${skill.command}，${skill.summary}` + (example ? `。提示词例子：${example}` : "") + (recommendation ? `。Agent 推荐第 ${recommendation.rank} 位：${recommendation.reason}` : "");
      return h("div", {
        className: "skh-card" + (disabled ? " is-disabled" : "") + (skill.hidden ? " is-removed" : "") + (busy ? " is-busy" : ""),
        style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft },
        role: "group", "aria-label": skill.title, "data-skill": skill.name,
      },
        h("button", {
          type: "button", className: "skh-card-main", disabled,
          title: skill.hidden ? "已卸载，可在下方恢复" : internal ? "这个技能仅供代理内部调用" : `点击插入 ${skill.command}`,
          "aria-label": cardLabel, onClick: props.onPick,
        },
          h("span", { className: "skh-card-icon" }, h(Icon, { name: category.icon || "box", size: 19 })),
          h("span", { className: "skh-card-body" },
            h("span", { className: "skh-card-top" },
              h("strong", { className: "skh-card-title" }, skill.title),
              h("code", { className: "skh-card-cmd" }, skill.command),
              h("span", { className: "skh-tag", style: { "--skh-tag-color": kindTag.color, "--skh-tag-soft": kindTag.soft } }, kindTag.label),
              skill.usageCount > 0 ? h("span", { className: "skh-usage" }, h(Icon, { name: "clock", size: 11 }), `用过 ${skill.usageCount} 次`) : null),
            h("span", { className: "skh-card-summary", title: skill.summary }, skill.summary),
            recommendation ? h("span", { className: "skh-card-rec" },
              h(Icon, { name: "sparkles", size: 12 }),
              h("strong", null, `推荐 #${recommendation.rank}`),
              h("span", { className: "skh-card-rec-reason" }, recommendation.reason || "当前需求最相关的技能之一")) : null,
            example ? h("span", { className: "skh-card-example" },
              h("span", { className: "skh-example-label" }, "提示词例子"),
              h("span", { className: "skh-example-text" }, `“${example}”`)) : null),
          skill.hidden ? null : h("span", { className: "skh-card-action" }, disabled ? "仅内部" : h(React.Fragment, null, h("span", null, "插入"), h(Icon, { name: "corner", size: 14 })))),
        h("div", { className: "skh-card-manage", role: "group", "aria-label": `管理「${skill.title}」` },
          skill.hidden
            ? h(React.Fragment, null,
                h("span", { className: "skh-removed-note" }, h(Icon, { name: "off", size: 14 }), "已卸载 · 技能和文件仍在"),
                h("button", { type: "button", className: "skh-card-tool is-restore", disabled: busy, "aria-label": `恢复「${skill.title}」`, "data-skh-action": "restore", onClick: props.onRestore },
                  h(Icon, { name: "undo", size: 14 }), "恢复显示"))
            : h(React.Fragment, null,
                h("label", { className: "skh-inline-field", title: `调整「${skill.title}」的分类` },
                  h("span", null, "分类"),
                  h("select", {
                    className: "skh-cat-select", value: skill.categoryId, disabled: busy,
                    "aria-label": `调整「${skill.title}」的分类`, "data-skh-action": "category",
                    onChange: (event: any) => props.onCategory(String(event.target.value)),
                  }, categories.map((item) => h("option", { key: item.id, value: item.id }, item.name)))),
                h("button", {
                  type: "button", className: "skh-card-tool is-edit", disabled: busy || !skill.editable,
                  title: skill.editable ? `编辑「${skill.title}」的 SKILL.md 文件` : (skill.editBlockedReason || "这个技能不能在技能中心编辑。"),
                  "aria-label": `编辑「${skill.title}」`, "data-skh-action": "edit", onClick: props.onEdit,
                }, h(Icon, { name: "pencil", size: 13 }), "编辑"),
                h("button", { type: "button", className: "skh-card-tool", disabled: busy || !props.canMoveUp, title: props.canMoveUp ? `上移「${skill.title}」` : "已经是当前分类的第一项", "aria-label": `上移「${skill.title}」`, "data-skh-action": "up", onClick: () => props.onMove(-1) },
                  h(Icon, { name: "up", size: 14 }), "上移"),
                h("button", { type: "button", className: "skh-card-tool", disabled: busy || !props.canMoveDown, title: props.canMoveDown ? `下移「${skill.title}」` : "已经是当前分类的最后一项", "aria-label": `下移「${skill.title}」`, "data-skh-action": "down", onClick: () => props.onMove(1) },
                  h(Icon, { name: "down", size: 14 }), "下移"),
                h("button", { type: "button", className: "skh-card-tool is-danger", disabled: busy, title: "从技能中心卸载，不会删除技能文件", "aria-label": `卸载「${skill.title}」`, "data-skh-action": "remove", onClick: props.onRemove },
                  h(Icon, { name: "trash", size: 13 }), "卸载"))));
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
.skh-manage-entry{padding:0 11px;flex:none}
.skh-iconbtn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;border:0;background:transparent;color:var(--skh-muted);padding:0;flex:none;transition:background .15s,color .15s}
.skh-iconbtn:hover:not(:disabled){background:var(--skh-hover);color:var(--skh-text)}
.skh-iconbtn:disabled{opacity:.3}
.skh-iconbtn-small{width:26px;height:26px;border-radius:7px}
.skh-picker-close{width:34px;height:34px}
.skh-p-body{display:grid;grid-template-columns:206px minmax(0,1fr);flex:1;min-height:0}
.skh-p-onlybody{display:flex;flex:1;min-height:0}
.skh-inline-field{display:inline-flex;align-items:center;gap:5px;min-width:0;font-size:11px;font-weight:650;color:var(--skh-muted);white-space:nowrap}
.skh-cat-select{height:26px;max-width:142px;padding:0 6px;border:1px solid var(--skh-border);border-radius:7px;background:var(--skh-bg);color:var(--skh-text2);font-size:11.5px;font-weight:600;cursor:pointer}
.skh-cat-select:hover:not(:disabled){border-color:var(--skh-border2)}
.skh-cat-select:disabled{opacity:.5;cursor:default}
.skh-card-tool{display:inline-flex;align-items:center;justify-content:center;gap:3px;height:26px;padding:0 7px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--skh-muted);font-size:11px;font-weight:600;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}
.skh-card-tool:hover:not(:disabled){background:var(--skh-hover);color:var(--skh-text)}
.skh-card-tool:disabled{opacity:.32}
.skh-card-tool.is-danger{color:var(--skh-danger)}
.skh-card-tool.is-danger:hover:not(:disabled){background:rgba(217,72,95,.1);color:var(--skh-danger)}
.skh-card-tool.is-restore{margin-left:auto;color:var(--skh-cat);border-color:var(--skh-cat);background:var(--skh-bg)}
.skh-card-tool.is-restore:hover:not(:disabled){background:var(--skh-cat-soft);color:var(--skh-cat)}
.skh-card-tool.is-edit{color:var(--skh-accent)}
.skh-card-tool.is-edit:hover:not(:disabled){background:var(--skh-accent-soft);color:var(--skh-accent)}
.skh-editor{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0}
.skh-editor-head{display:flex;align-items:center;gap:10px;padding:14px 16px 13px;border-bottom:1px solid var(--skh-border);background:var(--skh-bg);flex:none;min-width:0}
.skh-editor-back{flex:none}
.skh-editor-title{display:flex;flex-direction:column;min-width:0;flex:1 1 auto;line-height:1.3}
.skh-editor-title strong{font-size:14.5px;font-weight:700;color:var(--skh-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skh-editor-title small{margin-top:4px;font-family:var(--skh-mono);font-size:10.5px;color:var(--skh-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.skh-editor-actions{display:flex;align-items:center;gap:8px;flex:none}
.skh-editor-main{flex:1;min-height:0;display:flex;flex-direction:row;gap:0;padding:0;overflow:hidden}
.skh-editor-files{width:218px;flex:none;display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--skh-border);background:var(--skh-soft)}
.skh-editor-files-head{display:flex;align-items:center;gap:6px;padding:12px 12px 8px;font-size:11.5px;color:var(--skh-text2);flex:none}
.skh-editor-files-head strong{font-weight:700}
.skh-editor-files-head span{margin-left:auto;font-size:10.5px;color:var(--skh-muted);white-space:nowrap}
.skh-editor-tree{flex:1;min-height:0;overflow:auto;padding:2px 6px 8px}
.skh-tree-row{display:flex;align-items:center;gap:6px;width:100%;height:28px;border:0;border-radius:7px;background:transparent;color:var(--skh-text2);font-size:12px;text-align:left;white-space:nowrap;flex:none;min-width:0}
.skh-tree-row.is-dir{color:var(--skh-muted);font-weight:600;padding-right:8px}
.skh-tree-row.is-file{cursor:pointer;padding-right:8px}
.skh-tree-row.is-file:hover:not(:disabled){background:var(--skh-hover);color:var(--skh-text)}
.skh-tree-row.is-active{background:var(--skh-accent-soft);color:var(--skh-accent);font-weight:700;cursor:default}
.skh-tree-row:disabled:not(.is-active){opacity:.5;cursor:default}
.skh-tree-row .skh-svg{flex:none}
.skh-tree-label{overflow:hidden;text-overflow:ellipsis;flex:1 1 auto;min-width:0}
.skh-tree-badge{margin-left:auto;flex:none;font-style:normal;font-size:9.5px;font-weight:700;padding:1px 5px;border-radius:5px;background:var(--skh-accent-soft);color:var(--skh-accent)}
.skh-tree-lock{flex:none;font-size:9.5px;color:var(--skh-muted)}
.skh-editor-files-note{flex:none;padding:8px 12px;font-size:10.5px;line-height:1.55;color:var(--skh-muted);border-top:1px solid var(--skh-border)}
.skh-editor-work{flex:1 1 auto;min-width:0;min-height:0;display:flex;flex-direction:column;gap:9px;padding:12px 16px 14px;overflow:hidden}
.skh-form{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:13px;padding-right:3px}
.skh-field{display:flex;flex-direction:column;gap:6px;flex:none}
.skh-field-body{flex:1 1 auto;min-height:260px}
.skh-field-head{display:flex;align-items:center;gap:8px;min-height:24px}
.skh-field-label{font-size:12.5px;font-weight:700;color:var(--skh-text)}
.skh-form-meta{margin-left:auto;font-size:10.5px;color:var(--skh-muted);white-space:nowrap}
.skh-mini-btn{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border:1px solid var(--skh-border);border-radius:8px;background:var(--skh-bg);color:var(--skh-accent);font-size:11px;font-weight:650;white-space:nowrap;cursor:pointer;flex:none;transition:border-color .13s,background .13s,color .13s}
.skh-mini-btn:hover:not(:disabled){border-color:var(--skh-accent);background:var(--skh-accent-soft)}
.skh-mini-btn:disabled{opacity:.45;cursor:default}
.skh-input{width:100%;margin:0;padding:9px 11px;border:1px solid var(--skh-border);border-radius:10px;background:var(--skh-soft);color:var(--skh-text);font-family:inherit;font-size:12.5px;line-height:1.65;outline:0;resize:vertical;transition:border-color .15s,box-shadow .15s,background .15s}
.skh-input:focus{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 3px var(--skh-accent-soft)}
.skh-input:disabled{opacity:.62;cursor:default}
.skh-desc-input{min-height:86px}
.skh-body-input{flex:1 1 auto;min-height:240px;resize:none;font-family:var(--skh-mono);font-size:12.3px;line-height:1.75;white-space:pre-wrap;overflow:auto}
.skh-field-hint{font-size:11px;line-height:1.55;color:var(--skh-muted)}
.skh-field-warn{flex:none;display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:9px;background:rgba(217,72,95,.08);color:var(--skh-danger);font-size:11.5px;font-weight:650}
.skh-invoke-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.skh-toggle-card{display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border:1px solid var(--skh-border);border-radius:10px;background:var(--skh-soft);cursor:pointer;transition:border-color .13s,background .13s}
.skh-toggle-card.is-on{border-color:rgba(79,107,240,.32);background:var(--skh-accent-soft)}
.skh-toggle-card input{margin:2px 0 0;accent-color:var(--skh-accent);flex:none}
.skh-toggle-text{display:flex;flex-direction:column;gap:3px;min-width:0}
.skh-toggle-text strong{font-size:12px;color:var(--skh-text)}
.skh-toggle-text small{font-size:10.8px;line-height:1.55;color:var(--skh-muted)}
.skh-other-fields{flex:none;border:1px solid var(--skh-border);border-radius:10px;background:var(--skh-soft);padding:8px 10px}
.skh-other-fields summary{cursor:pointer;font-size:11.5px;font-weight:650;color:var(--skh-text2)}
.skh-other-row{display:flex;gap:8px;align-items:baseline;padding-top:6px;font-size:11px;color:var(--skh-muted);line-height:1.55}
.skh-other-row code{font-family:var(--skh-mono);font-size:10.5px;color:var(--skh-accent);flex:none}
.skh-other-row span{word-break:break-all}
.skh-mode-switch{display:flex;align-items:center;gap:2px;padding:2px;border-radius:9px;background:var(--skh-soft);border:1px solid var(--skh-border);flex:none}
.skh-mode-btn{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 9px;border:0;border-radius:7px;background:transparent;color:var(--skh-muted);font-size:11.5px;font-weight:650;cursor:pointer;white-space:nowrap}
.skh-mode-btn.is-active{background:var(--skh-bg);color:var(--skh-accent);box-shadow:0 1px 3px rgba(20,25,50,.12)}
.skh-mode-btn:disabled:not(.is-active){opacity:.42;cursor:default}
.skh-raw-toolbar{display:flex;align-items:center;gap:8px;flex:none;min-height:26px}
.skh-raw-file{display:inline-flex;align-items:center;gap:5px;font-family:var(--skh-mono);font-size:11px;color:var(--skh-muted);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.skh-raw-toolbar .skh-mini-btn{margin-left:auto}
.skh-editor-hint{flex:none;font-size:11.5px;line-height:1.65;color:var(--skh-muted)}
.skh-editor-hint code{font-family:var(--skh-mono);font-size:10.8px;padding:1px 4px;border-radius:4px;background:var(--skh-accent-soft);color:var(--skh-accent);font-weight:600}
.skh-editor-alert{flex:none;display:flex;align-items:flex-start;gap:7px;padding:8px 11px;border-radius:10px;background:rgba(217,72,95,.09);color:var(--skh-danger);font-size:12px;line-height:1.6;font-weight:600}
.skh-editor-alert .skh-svg{margin-top:2px}
.skh-editor-confirm{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 11px;border-radius:10px;background:rgba(217,138,11,.12);color:#9a5b00;font-size:12px;line-height:1.5;font-weight:600}
.skh-editor-confirm-actions{display:flex;align-items:center;gap:6px;flex:none}
.skh-editor-confirm .skh-btn{height:28px;padding:0 10px;font-size:11.5px}
.skh-editor-text{flex:1 1 auto;min-height:0;width:100%;resize:none;margin:0;padding:13px 15px;border:1px solid var(--skh-border);border-radius:12px;background:var(--skh-soft);color:var(--skh-text);font-family:var(--skh-mono);font-size:12.5px;line-height:1.75;tab-size:2;outline:0;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;transition:border-color .15s,box-shadow .15s,background .15s}
.skh-editor-text:focus{border-color:var(--skh-accent);background:var(--skh-bg);box-shadow:0 0 0 3px var(--skh-accent-soft)}
.skh-editor-text:disabled{opacity:.62;cursor:default}
.skh-editor-status{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 2px;font-size:11px;color:var(--skh-muted)}
.skh-editor-status .is-dirty{color:#a86300;font-weight:650}
.skh-btn-danger{border-color:rgba(217,72,95,.3);color:var(--skh-danger);background:var(--skh-bg)}
.skh-btn-danger:hover:not(:disabled){border-color:var(--skh-danger);background:rgba(217,72,95,.1);color:var(--skh-danger)}
.skh-removed-note{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--skh-muted);white-space:nowrap}
.skh-center{flex:1}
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
.skh-main-actions{display:flex;align-items:center;gap:8px;flex:none}
.skh-hidden-toggle{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border:1px solid var(--skh-border);border-radius:8px;background:var(--skh-bg);color:var(--skh-muted);font-size:11px;font-weight:600;white-space:nowrap}
.skh-hidden-toggle:hover,.skh-hidden-toggle.is-active{background:var(--skh-hover);color:var(--skh-accent);border-color:var(--skh-border2)}
.skh-hidden-toggle.is-active{background:var(--skh-accent-soft);border-color:transparent}
.skh-main-icon-removed{color:var(--skh-danger);background:rgba(217,72,95,.09)}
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
.skh-card{display:flex;flex-direction:column;align-items:stretch;width:100%;border:1px solid var(--skh-border);border-radius:13px;background:var(--skh-el);color:inherit;box-shadow:0 1px 1px rgba(15,23,42,.025);transition:border-color .15s,box-shadow .15s,background .15s;position:relative;overflow:hidden}
.skh-card:hover:not(.is-disabled),.skh-card:focus-within{border-color:var(--skh-cat);box-shadow:0 4px 15px rgba(15,23,42,.07)}
.skh-card-main{display:flex;align-items:center;gap:12px;width:100%;padding:11px 12px;text-align:left;border:0;border-radius:0;background:transparent;color:inherit;transition:background .15s}
.skh-card-main:hover:not(:disabled){background:var(--skh-bg)}
.skh-card-main:active:not(:disabled){background:var(--skh-hover)}
.skh-card-main:disabled{cursor:default}
.skh-card.is-disabled .skh-card-main{opacity:.62}
.skh-card.is-removed{box-shadow:none}
.skh-card-main:focus-visible{outline-offset:-2px}
.skh-card-icon{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:11px;background:var(--skh-cat-soft);color:var(--skh-cat);flex:none}
.skh-card-body{display:flex;flex-direction:column;flex:1;min-width:0}
.skh-card-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}
.skh-card-title{font-size:13.5px;font-weight:680;color:var(--skh-text);line-height:1.45}
.skh-card-cmd{font-family:var(--skh-mono);font-size:11px;line-height:1.55;padding:1px 6px;border-radius:6px;background:var(--skh-cat-soft);color:var(--skh-cat);font-weight:600;letter-spacing:-.015em;white-space:nowrap}
.skh-tag{font-size:10px;line-height:1.5;padding:1px 6px;border-radius:5px;color:var(--skh-tag-color,var(--skh-muted));background:var(--skh-tag-soft,var(--skh-soft));font-weight:600;white-space:nowrap}
.skh-usage{display:inline-flex;align-items:center;gap:3px;font-size:10.5px;color:var(--skh-muted);white-space:nowrap}
.skh-card-summary{font-size:12.5px;line-height:1.62;color:var(--skh-text2);margin-top:3px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.skh-card-example{display:flex;align-items:flex-start;gap:6px;align-self:flex-start;max-width:100%;margin-top:5px;padding:4px 8px 4px 9px;border-left:3px solid var(--skh-cat);border-radius:0 7px 7px 0;background:var(--skh-cat-soft);font-size:11.5px;line-height:1.65}
.skh-example-label{flex:none;color:var(--skh-cat);font-weight:700;font-size:10.5px;line-height:1.8;white-space:nowrap}
.skh-example-text{min-width:0;color:var(--skh-text);overflow-wrap:anywhere;text-wrap:pretty}
.skh-card-action{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:none;min-width:52px;height:28px;padding:0 8px;border-radius:8px;font-size:11.5px;font-weight:600;color:var(--skh-muted);background:var(--skh-soft);opacity:.78;transition:all .15s}
.skh-card:hover:not(.is-disabled) .skh-card-action,.skh-card-main:focus-visible .skh-card-action{color:#fff;background:var(--skh-cat);opacity:1}
.skh-center{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:42px 24px;color:var(--skh-muted);text-align:center;font-size:12.5px}
.skh-center strong{font-size:14px;color:var(--skh-text);font-weight:680}
.skh-center .skh-btn{margin-top:8px}
.skh-spinner{width:26px;height:26px;border-radius:99px;border:2.5px solid var(--skh-border);border-top-color:var(--skh-accent);animation:skh-spin .85s linear infinite;margin-bottom:3px}
.skh-error-icon,.skh-empty-art{display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:16px;background:var(--skh-soft);color:var(--skh-muted);margin-bottom:3px}
.skh-error-icon{color:var(--skh-danger);background:rgba(217,72,95,.09)}
.skh-toast{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:5;display:inline-flex;align-items:center;gap:7px;max-width:min(480px,calc(100% - 36px));padding:9px 14px;border-radius:11px;color:#fff;background:#24324a;box-shadow:0 8px 24px rgba(15,23,42,.24);font-size:12.5px;line-height:1.45;animation:skh-toastin .19s ease-out}
.skh-toast.is-error{background:#b8384d}
.skh-toast span{min-width:0}
.skh-p-onlybody{position:relative}
.skh-picker>.skh-toast{position:absolute}

.skh-p-scroll::-webkit-scrollbar,.skh-p-aside::-webkit-scrollbar{width:8px;height:8px}
.skh-p-scroll::-webkit-scrollbar-thumb,.skh-p-aside::-webkit-scrollbar-thumb{background:var(--skh-border2);border-radius:99px;border:2px solid transparent;background-clip:padding-box}
.skh-p-scroll::-webkit-scrollbar-thumb:hover,.skh-p-aside::-webkit-scrollbar-thumb:hover{background:var(--skh-muted);background-clip:padding-box;border:2px solid transparent}
.skh-pickbtn{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:30px;padding:0 11px;border:0;border-radius:99px;background:linear-gradient(135deg,#4f6ef7 0%,#6d5cf1 55%,#8a5bea 100%);color:#fff;font-size:12px;font-weight:700;line-height:1;white-space:nowrap;flex:none;box-shadow:0 3px 10px rgba(79,110,247,.28),inset 0 1px 0 rgba(255,255,255,.22);transition:transform .15s,box-shadow .15s,opacity .15s}
.skh-pickbtn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 5px 14px rgba(79,110,247,.34),inset 0 1px 0 rgba(255,255,255,.24)}
.skh-pickbtn:active:not(:disabled){transform:translateY(0)}
.skh-pickbtn:disabled{opacity:.68;cursor:default;box-shadow:none}
.skh-pickbtn.is-busy .skh-svg{animation:skh-spin 2.4s linear infinite}
.skh-recbar{display:flex;align-items:center;gap:10px;min-width:0;padding:10px 16px;border-bottom:1px solid var(--skh-border);background:linear-gradient(90deg,rgba(79,110,247,.09),rgba(138,91,234,.065));flex:none}
.skh-recbar.is-waiting{background:linear-gradient(90deg,rgba(79,110,247,.075),rgba(79,110,247,.025))}
.skh-recbar.is-waiting .skh-spinner{width:16px;height:16px;flex:none;border-width:2px}
.skh-recbar.is-error{background:rgba(217,70,70,.065)}
.skh-recbar-icon{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9px;flex:none;color:#4f5fea;background:rgba(79,99,234,.12)}
.skh-recbar.is-error .skh-recbar-icon{color:#c24141;background:rgba(217,70,70,.11)}
.skh-recbar-text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
.skh-recbar-text strong{font-size:12.5px;font-weight:720;color:var(--skh-text);line-height:1.4}
.skh-recbar-text span{font-size:11.5px;line-height:1.5;color:var(--skh-text2);overflow-wrap:anywhere}
.skh-recbar-actions{display:flex;align-items:center;gap:6px;flex:none;margin-left:auto}
.skh-recbtn{display:inline-flex;align-items:center;gap:4px;height:27px;padding:0 9px;border:1px solid var(--skh-border);border-radius:8px;background:var(--skh-bg);color:var(--skh-text2);font-size:11.5px;font-weight:650;white-space:nowrap}
.skh-recbtn:hover{border-color:var(--skh-accent);color:var(--skh-accent)}
.skh-recbtn.is-primary{border-color:transparent;background:var(--skh-accent);color:#fff}
.skh-recbtn.is-primary:hover{filter:brightness(1.04);color:#fff}
.skh-card-rec{display:flex;align-items:flex-start;gap:5px;margin-top:6px;padding:5px 8px;border-radius:8px;background:linear-gradient(90deg,rgba(79,110,247,.095),rgba(138,91,234,.055));color:#4351c9;font-size:11.5px;line-height:1.5}
.skh-card-rec .skh-svg{flex:none;margin-top:2px;color:#5b5ce8}
.skh-card-rec strong{flex:none;font-weight:720;white-space:nowrap}
.skh-card-rec-reason{min-width:0;color:var(--skh-text2);overflow-wrap:anywhere}
@keyframes skh-rise{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes skh-spin{to{transform:rotate(360deg)}}
@keyframes skh-toastin{from{opacity:0;transform:translate(-50%,6px)}to{opacity:1;transform:translate(-50%,0)}}
@media (max-width:760px){
  .skh-picker{max-width:calc(100vw - 12px)}
  .skh-brand-text small{display:none}
  .skh-p-body{grid-template-columns:minmax(0,1fr)}
  .skh-p-aside{display:none}
  .skh-group-head small{display:none}
  .skh-card-action{display:none}
  .skh-p-head{gap:8px;padding:12px 12px}
  .skh-tagbar{gap:8px;padding:8px 12px}
  .skh-tagbar-label{font-size:0}
  .skh-tagbar-label::after{content:"标签";font-size:11.5px}
  .skh-pickbtn{padding:0 9px}
  .skh-recbar{align-items:flex-start;flex-wrap:wrap;padding:9px 12px}
  .skh-recbar-actions{margin-left:38px}
  .skh-main-head{align-items:flex-start;gap:8px;padding:12px 14px 8px}
  .skh-main-titlewrap small{white-space:normal}
  .skh-main-actions{flex-direction:column;align-items:flex-end;gap:4px}
  .skh-p-scroll{padding:2px 10px 16px 12px}
  .skh-card-manage{gap:3px;padding:6px 7px 6px 10px}
  .skh-card-tool{padding:0 6px}
  .skh-inline-field>span{display:none}
  .skh-editor-head{gap:7px;padding:11px 12px;flex-wrap:wrap}
  .skh-editor-back{padding:0 9px}
  .skh-editor-title{flex:1 1 120px}
  .skh-mode-switch{order:6}
  .skh-editor-main{flex-direction:column;padding:0}
  .skh-editor-files{width:auto;max-height:132px;border-right:0;border-bottom:1px solid var(--skh-border)}
  .skh-editor-files-head{padding:8px 10px 4px}
  .skh-editor-files-note{display:none}
  .skh-editor-tree{max-height:78px;padding:2px 5px 6px}
  .skh-editor-work{padding:9px 10px 10px}
  .skh-invoke-grid{grid-template-columns:1fr}
}
@media (prefers-reduced-motion:reduce){
  .skh-picker,.skh-toast{animation:none}
  .skh-spinner{animation-duration:1.8s}
}
`;

    const inject = ["slots"];

    function apply(ctx: HubSlotContext) {
      ctx.effect(() => {
        if (typeof document === "undefined") return undefined;
        const previous = document.getElementById("dsh-skill-hub-style");
        if (previous) previous.remove();
        const style = document.createElement("style");
        style.id = "dsh-skill-hub-style";
        style.setAttribute("data-dsh-skill-hub", "style");
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => { style.remove(); };
      }, "dsh-skill-hub: styles");
      const slotRegistry = ((typeof ctx.get === "function" ? ctx.get("slots") : undefined) || ctx.slots) as HubSlotContext["slots"];
      ctx.effect(() => slotRegistry.inject("conversation.input.left", () => slotRegistry.register({
        name: "conversation.input.left",
        id: "dsh-skill-hub-entry",
        order: 9,
        label: () => "技能中心",
      }, EntryButton)), "dsh-skill-hub: entry");
      ctx.effect(() => slotRegistry.inject("conversation.input.overlay", () => slotRegistry.register({
        name: "conversation.input.overlay",
        id: "dsh-skill-hub-picker",
        order: 4,
        label: () => "技能中心浏览面板",
      }, PickerPortal)), "dsh-skill-hub: picker");
    }

    module.exports = { inject, apply };
    return module.exports;
  },
});
