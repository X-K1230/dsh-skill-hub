"use strict";
window.__ModuleLoader__.load({
  id: "dsh-skill-hub",
  factory: (require2) => {
    const module = { exports: {} };
    const exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    const React = require2("react");
    const ReactDOM = require2("react-dom");
    const h = React.createElement;
    const { useState, useEffect, useLayoutEffect, useRef } = React;
    const BASE = "/_dsh/dsh-skill-hub";
    const G = {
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
      recommendation: null
    };
    const listeners = /* @__PURE__ */ new Set();
    let toastTimer;
    let recommendationTimer;
    let conversationSnapshot = null;
    let loadSeq = 0;
    let editorSeq = 0;
    let currentLoad = null;
    function emit() {
      for (const listener of Array.from(listeners)) {
        try {
          listener();
        } catch (_) {
        }
      }
    }
    function useStore() {
      const [, force] = React.useReducer((n) => n + 1, 0);
      useEffect(() => {
        listeners.add(force);
        return () => {
          listeners.delete(force);
        };
      }, []);
      return G;
    }
    async function api(path, body) {
      const init = body === void 0 ? { method: "GET", headers: { "accept": "application/json" } } : { method: "POST", headers: { "content-type": "application/json", "accept": "application/json" }, body: JSON.stringify(body) };
      let response;
      try {
        response = await fetch(BASE + path, init);
      } catch (_) {
        throw new Error("\u8FDE\u63A5\u4E0D\u4E0A\u6280\u80FD\u4E2D\u5FC3\u670D\u52A1\uFF0C\u8BF7\u786E\u8BA4\u63D2\u4EF6\u5BBF\u4E3B\u5DF2\u52A0\u8F7D\u3002");
      }
      let payload;
      try {
        payload = await response.json();
      } catch (_) {
        throw new Error("\u6280\u80FD\u4E2D\u5FC3\u8FD4\u56DE\u4E86\u65E0\u6CD5\u8BC6\u522B\u7684\u5185\u5BB9\u3002");
      }
      if (!response.ok || !payload || payload.ok !== true) throw new Error(payload && payload.error && payload.error.message ? payload.error.message : "\u64CD\u4F5C\u6CA1\u6709\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
      return payload.value;
    }
    async function reloadCatalog(options) {
      const force = !!(options && options.force);
      if (currentLoad && !force) return currentLoad;
      const seq = ++loadSeq;
      G.loading = true;
      if (!G.catalog) G.error = null;
      emit();
      const job = (async () => {
        try {
          const query = G.cwd ? `?cwd=${encodeURIComponent(G.cwd)}` : "";
          const value = await api(`/catalog${query}`);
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
      try {
        return await job;
      } finally {
        if (currentLoad === job) currentLoad = null;
      }
    }
    function notify(message, type) {
      const id = Date.now() + Math.random();
      G.toast = { id, message, type: type || "success" };
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        if (G.toast && G.toast.id === id) {
          G.toast = null;
          emit();
        }
      }, 3e3);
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
    function draftFromMeta(meta) {
      return { description: meta.description, whenToUse: meta.whenToUse, modelInvocable: meta.modelInvocable, userInvocable: meta.userInvocable, body: meta.body };
    }
    function draftEqual(left, right) {
      return Boolean(left && right && left.description === right.description && left.whenToUse === right.whenToUse && left.modelInvocable === right.modelInvocable && left.userInvocable === right.userInvocable && left.body === right.body);
    }
    function editorDirty(session) {
      if (!session || session.loading || session.saving || session.loadError) return false;
      if (session.main && session.mode === "structured" && session.metadata) return !draftEqual(session.metadata, session.originalMeta);
      return session.content !== session.original;
    }
    function editorBusy(session) {
      return Boolean(session && (session.saving || Boolean(session.translating)));
    }
    function requestClosePicker() {
      const session = G.editor;
      if (session) {
        if (editorBusy(session)) return;
        if (editorDirty(session)) {
          if (!session.confirmLeave) {
            session.confirmLeave = true;
            session.confirmSwitchFile = null;
            emit();
          }
          return;
        }
      }
      closePicker();
    }
    function requestLeaveEditor() {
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
    function continueEditing() {
      const session = G.editor;
      if (!session) return;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
    }
    function discardEditing() {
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
    function applyEditorDocument(session, document2) {
      session.path = document2.path;
      session.root = document2.root ?? null;
      session.files = Array.isArray(document2.files) ? document2.files : [];
      session.filesTruncated = Boolean(document2.filesTruncated);
      session.main = document2.main !== false;
      session.file = document2.file || (session.main ? "SKILL.md" : "");
      session.revision = document2.revision;
      session.content = document2.content;
      session.original = document2.content;
      session.metadata = null;
      session.originalMeta = null;
      session.otherFields = [];
      session.mode = "raw";
      if (session.main && document2.metadata) {
        const draft = draftFromMeta(document2.metadata);
        session.metadata = { ...draft };
        session.originalMeta = { ...draft };
        session.otherFields = Array.isArray(document2.metadata.otherFields) ? document2.metadata.otherFields : [];
        session.mode = "structured";
      }
      session.loading = false;
      session.loadError = null;
      session.saveError = null;
      session.translating = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
    }
    async function loadEditorDocument(seq, name, file) {
      try {
        const cwd = G.cwd;
        const payload = { name };
        if (cwd) payload.cwd = cwd;
        if (file) payload.file = file;
        const raw = await api("/skill/read", payload);
        if (seq !== editorSeq || !G.editor || G.editor.name !== name) return;
        applyEditorDocument(G.editor, raw);
        emit();
      } catch (err) {
        if (seq !== editorSeq || !G.editor || G.editor.name !== name) return;
        G.editor.loading = false;
        G.editor.loadError = err instanceof Error ? err.message : String(err);
        emit();
      }
    }
    function beginLoadEditorFile(session, file, targetMain) {
      const seq = ++editorSeq;
      const isMain = targetMain ?? session.files.some((item) => item.type === "file" && item.main && item.path === file);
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
      void loadEditorDocument(seq, session.name, isMain ? void 0 : file);
    }
    function openEditor(skill) {
      if (!skill.editable) {
        notify(skill.editBlockedReason || "\u8FD9\u4E2A\u6280\u80FD\u4E0D\u80FD\u5728\u6280\u80FD\u4E2D\u5FC3\u7F16\u8F91\u3002", "error");
        return;
      }
      const seq = ++editorSeq;
      G.editor = {
        name: skill.name,
        title: skill.title,
        command: skill.command,
        path: "",
        root: null,
        files: [],
        filesTruncated: false,
        main: true,
        file: "SKILL.md",
        revision: "",
        content: "",
        original: "",
        mode: "raw",
        metadata: null,
        originalMeta: null,
        otherFields: [],
        loading: true,
        saving: false,
        translating: null,
        loadError: null,
        saveError: null,
        confirmLeave: false,
        confirmSwitchFile: null
      };
      G.toast = null;
      emit();
      void loadEditorDocument(seq, skill.name);
    }
    function retryEditor() {
      const session = G.editor;
      if (!session || editorBusy(session)) return;
      beginLoadEditorFile(session, session.file, session.main);
    }
    function changeEditorContent(content) {
      const session = G.editor;
      if (!session || editorBusy(session) || session.loading || session.loadError) return;
      session.content = content;
      session.saveError = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
    }
    function changeEditorMeta(patch) {
      const session = G.editor;
      if (!session || !session.metadata || editorBusy(session) || session.loading || session.loadError) return;
      session.metadata = { ...session.metadata, ...patch };
      session.saveError = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
    }
    function changeEditorMode(mode) {
      const session = G.editor;
      if (!session || !session.main || !session.metadata || session.mode === mode || session.loading || editorBusy(session) || session.loadError || editorDirty(session)) return;
      session.mode = mode;
      session.saveError = null;
      emit();
    }
    function selectEditorFile(file) {
      const session = G.editor;
      if (!session || session.loading || editorBusy(session) || session.loadError || file === session.file) return;
      const entry = session.files.find((item) => item.type === "file" && item.path === file);
      if (!entry || !entry.editable) return;
      if (editorDirty(session)) {
        session.confirmSwitchFile = file;
        session.confirmLeave = false;
        emit();
        return;
      }
      beginLoadEditorFile(session, file);
    }
    async function translateEditorField(field) {
      const session = G.editor;
      if (!session || session.loading || editorBusy(session) || session.loadError) return;
      let text = "";
      if (field === "content") text = session.content;
      else if (session.main && session.mode === "structured" && session.metadata) text = session.metadata[field];
      if (!text.trim()) {
        notify("\u6CA1\u6709\u53EF\u7FFB\u8BD1\u7684\u5185\u5BB9", "error");
        return;
      }
      if (text.length > 5e4) {
        notify("\u8981\u7FFB\u8BD1\u7684\u5185\u5BB9\u8D85\u8FC7 50000 \u5B57\u7B26\uFF0C\u8BF7\u5206\u6BB5\u7FFB\u8BD1", "error");
        return;
      }
      session.translating = field;
      session.saveError = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
      try {
        const raw = await api("/skill/translate", { text, targetLanguage: "zh-CN" });
        if (G.editor !== session || session.translating !== field) return;
        const result = raw;
        if (field === "content") session.content = result.text;
        else if (session.metadata) session.metadata = { ...session.metadata, [field]: result.text };
        session.translating = null;
        const labels = { description: "\u6280\u80FD\u63CF\u8FF0", whenToUse: "\u8865\u5145\u9002\u7528\u65F6\u673A", body: "\u6307\u4EE4\u6B63\u6587", content: "\u5F53\u524D\u6587\u4EF6" };
        notify(`${labels[field]}\u5DF2\u8BD1\u6210\u7B80\u4F53\u4E2D\u6587\uFF0C\u8BF7\u68C0\u67E5\u540E\u4FDD\u5B58`);
        emit();
      } catch (err) {
        if (G.editor !== session) return;
        session.translating = null;
        session.saveError = err instanceof Error ? err.message : String(err);
        emit();
      }
    }
    async function saveEditor() {
      const session = G.editor;
      if (!session || editorBusy(session) || session.loading || session.loadError || !editorDirty(session)) return;
      const targetName = session.name;
      session.saving = true;
      session.saveError = null;
      session.confirmLeave = false;
      session.confirmSwitchFile = null;
      emit();
      try {
        const payload = { name: targetName, baseRevision: session.revision };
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
        const saved = raw;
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
        const target = G.catalog ? G.catalog.skills.find((item) => item.name === targetName) : void 0;
        if (target && session.main && saved.summary !== void 0 && saved.userInvocable !== void 0 && saved.modelInvocable !== void 0) {
          target.summary = saved.summary;
          target.userInvocable = saved.userInvocable;
          target.modelInvocable = saved.modelInvocable;
        }
        notify(`\u5DF2\u4FDD\u5B58\u300C${session.title}\u300D`);
      } catch (err) {
        if (G.editor !== session) return;
        session.saving = false;
        session.saveError = err instanceof Error ? err.message : String(err);
        emit();
      }
    }
    function commandHits(draft, name) {
      const text = typeof draft === "string" ? draft : "";
      const escaped = String(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(`(^|\\s)\\/${escaped}(?=\\s|$)`, "g");
      const hits = [];
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const offset = match[1] ? match[1].length : 0;
        hits.push({ start: match.index + offset, end: pattern.lastIndex });
      }
      return hits;
    }
    function compactRepeatedCommand(draft, name) {
      const hits = commandHits(draft, name);
      if (hits.length < 2) return draft;
      let result = draft;
      for (let index = hits.length - 1; index >= 1; index -= 1) {
        const hit = hits[index];
        result = result.slice(0, hit.start) + result.slice(hit.end);
      }
      return result.replace(/[ \t]{2,}/g, " ");
    }
    function insertCommand(name) {
      const actions = G.composerActions;
      const token = `/${name} `;
      if (!actions) return { ok: false, error: "\u8F93\u5165\u6846\u8FD8\u6CA1\u51C6\u5907\u597D\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002" };
      const current = typeof G.draft === "string" ? G.draft : "";
      const existing = commandHits(current, name);
      if (existing.length > 1) {
        if (typeof actions.setDraft === "function") {
          try {
            actions.setDraft(compactRepeatedCommand(current, name));
            return { ok: true, deduped: true };
          } catch (_) {
          }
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
      } catch (_) {
      }
      try {
        if (typeof actions.setDraft === "function") {
          let existing2 = current;
          if (!existing2) {
            const root = document.querySelector('[data-composer-card] [contenteditable="true"]');
            existing2 = root ? String(root.innerText || root.textContent || "").replace(/\u00a0/g, " ") : "";
          }
          const fallbackHits = commandHits(existing2, name);
          if (fallbackHits.length > 1) {
            actions.setDraft(compactRepeatedCommand(existing2, name));
            return { ok: true, deduped: true, fallback: true };
          }
          if (fallbackHits.length === 1) return { ok: true, existing: true };
          if (existing2.endsWith("\n\n")) existing2 = existing2.replace(/\n+$/, "\n");
          const gap = existing2 && !/\s$/.test(existing2) ? " " : "";
          actions.setDraft(existing2 + gap + token);
          return { ok: true, fallback: true };
        }
      } catch (_) {
      }
      return { ok: false, error: "\u6CA1\u80FD\u5199\u5165\u8F93\u5165\u6846\uFF0C\u8BF7\u5148\u70B9\u4E00\u4E0B\u8F93\u5165\u6846\u518D\u8BD5\u3002" };
    }
    function chooseSkill(skill) {
      const result = insertCommand(skill.name);
      if (!result.ok) {
        notify(result.error || "\u6CA1\u80FD\u5199\u5165\u8F93\u5165\u6846\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", "error");
        return;
      }
      G.picker = false;
      G.toast = null;
      emit();
      api("/usage/bump", { name: skill.name }).then((rawUsage) => {
        const usage = rawUsage;
        if (!G.catalog) return;
        const target = G.catalog.skills.find((item) => item.name === skill.name);
        if (target) {
          if (target.usageCount === 0) G.catalog.stats.inserted += 1;
          target.usageCount = usage.count;
          target.lastUsedAt = usage.lastUsedAt;
        }
        emit();
        void reloadCatalog({ force: true });
      }).catch(() => {
      });
    }
    const ICONS = {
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
      heart: '<path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2z"/>'
    };
    function Icon(props) {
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
        dangerouslySetInnerHTML: { __html: ICONS[props.name] || ICONS.box }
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
      { color: "#70A11C", soft: "rgba(112,161,28,.13)" }
    ];
    function toneFor(catalog, categoryId) {
      const cats = catalog && Array.isArray(catalog.categories) ? catalog.categories : [];
      const index = cats.findIndex((item) => item.id === categoryId);
      return PALETTE[(index < 0 ? 9 : index) % PALETTE.length];
    }
    function Portal(props) {
      if (typeof document === "undefined") return props.children;
      if (ReactDOM && typeof ReactDOM.createPortal === "function") return ReactDOM.createPortal(props.children, document.body);
      return props.children;
    }
    function Toast() {
      if (!G.toast) return null;
      const error = G.toast.type === "error";
      return h(
        "div",
        { className: "skh-toast" + (error ? " is-error" : ""), role: "status", "aria-live": "polite" },
        h(Icon, { name: error ? "alert" : "check", size: 15 }),
        h("span", null, G.toast.message)
      );
    }
    function EntryButton() {
      useStore();
      useEffect(() => {
        if (!G.catalog && !G.loading) reloadCatalog();
      }, []);
      const count = G.catalog && G.catalog.stats ? G.catalog.stats.visible : 0;
      return h(
        "button",
        {
          type: "button",
          className: "skh-entry" + (G.picker ? " is-open" : ""),
          "data-dsh-skill-hub-entry": "",
          title: "\u6253\u5F00\u6280\u80FD\u4E2D\u5FC3\uFF1A\u6309\u573A\u666F\u627E\u6280\u80FD\uFF0C\u4E00\u952E\u63D2\u5165\u8C03\u7528\u547D\u4EE4",
          "aria-haspopup": "dialog",
          "aria-expanded": G.picker ? "true" : "false",
          onClick: (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (G.picker) requestClosePicker();
            else openPicker();
          }
        },
        h(Icon, { name: "hub", size: 15, weight: 1.9 }),
        h("span", null, "\u6280\u80FD"),
        count > 0 ? h("span", { className: "skh-entry-count" }, count) : null
      );
    }
    const KIND_TAGS = {
      poteto: { id: "poteto", label: "\u571F\u8C46\u5DE5\u4F5C\u6CD5", color: "#7558e8", soft: "rgba(117,88,232,.11)" },
      matt: { id: "matt", label: "Matt Pocock", color: "#2563c9", soft: "rgba(37,99,201,.1)" },
      builtin: { id: "builtin", label: "DSH \u81EA\u5E26", color: "#475569", soft: "rgba(71,85,105,.1)" },
      installed: { id: "installed", label: "\u5DF2\u88C5\u6269\u5C55", color: "#0f8a72", soft: "rgba(15,138,114,.1)" }
    };
    const KIND_TAG_ORDER = ["poteto", "matt", "builtin", "installed"];
    function isKindTag(value) {
      return value === "poteto" || value === "matt" || value === "builtin" || value === "installed";
    }
    function swapItems(items, from, to) {
      const next = [...items];
      if (from === to || from < 0 || to < 0 || from >= next.length || to >= next.length) return next;
      const moved = next[from];
      next[from] = next[to];
      next[to] = moved;
      return next;
    }
    function browseModel(catalog, state) {
      const categories = catalog ? catalog.categories : [];
      const all = catalog ? catalog.skills : [];
      const visible = all.filter((skill) => !skill.hidden);
      const hiddenSkills = all.filter((skill) => skill.hidden);
      const showingRemoved = Boolean(state.showHidden);
      const needle = String(state.query || "").trim().toLowerCase();
      const activeId = state.activeCat !== "all" && categories.some((c) => c.id === state.activeCat) ? state.activeCat : "all";
      const activeTag = !showingRemoved && state.activeTag !== "all" && isKindTag(state.activeTag) ? state.activeTag : "all";
      const recommendation = state.recommendation;
      const recommendationActive = !showingRemoved && recommendation?.status === "done" && recommendation.active === true && Array.isArray(recommendation.picks);
      const recommendedNames = recommendationActive ? new Set(recommendation.picks.map((pick) => pick.name)) : null;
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
        total: sourceVisible.filter((skill) => skill.kind === id).length
      })).filter((tag) => tag.total > 0);
      const matches = activeTag === "all" ? scoped : scoped.filter((skill) => skill.kind === activeTag);
      const activeTagInfo = activeTag === "all" ? null : KIND_TAGS[activeTag];
      const filterNotes = [];
      if (recommendationActive) filterNotes.push("\u5E2E\u4F60\u9009 \xB7 Agent \u63A8\u8350");
      if (needle) filterNotes.push(`\u5173\u952E\u8BCD\u300C${String(state.query).trim()}\u300D`);
      if (activeTagInfo) filterNotes.push(`\u6807\u7B7E\u300C${activeTagInfo.label}\u300D`);
      const groups = categories.map((category) => ({
        category,
        items: matches.filter((skill) => skill.categoryId === category.id)
      })).filter((group) => group.items.length > 0 && (activeId === "all" || group.category.id === activeId));
      const activeCategory = activeId === "all" ? null : categories.find((c) => c.id === activeId) ?? null;
      const activeTone = activeCategory ? toneFor(catalog, activeCategory.id) : { color: "#4F6EF7", soft: "rgba(79,110,247,.12)" };
      return { categories, visible, hiddenSkills, hiddenCount: hiddenSkills.length, showingRemoved, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible: sourceVisible.length, recommendationActive };
    }
    function invocationLabel(skill) {
      if (skill.userInvocable === false) return "\u4EC5 Agent \u81EA\u52A8\u8C03\u7528";
      if (skill.modelInvocable === false) return "\u4EC5\u7528\u6237\u624B\u52A8\u8C03\u7528";
      return "\u53CC\u5411\u53EF\u7528";
    }
    function assistantRepliesFromChat(chat) {
      const snapshot = chat && typeof chat === "object" ? chat : null;
      if (!snapshot || !snapshot.nodes || typeof snapshot.nodes.values !== "function") return [];
      let rawNodes;
      try {
        rawNodes = snapshot.nodes.values();
      } catch (_) {
        return [];
      }
      const replies = [];
      for (const raw of Array.from(Array.isArray(rawNodes) ? rawNodes : [])) {
        const node = raw;
        if (!node || node.kind !== "assistant-step" || !node.data) continue;
        const data = node.data;
        const finalNode = data.finalNode && typeof data.finalNode === "object" ? data.finalNode : null;
        const rawBlocks = Array.isArray(data.blocks) ? data.blocks : finalNode && Array.isArray(finalNode.blocks) ? finalNode.blocks : [];
        const blocks = rawBlocks;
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
    const RECOMMENDATION_STOP_TERMS = /* @__PURE__ */ new Set([
      "\u7684",
      "\u4E86",
      "\u548C",
      "\u4E0E",
      "\u53CA",
      "\u6216",
      "\u5728",
      "\u662F",
      "\u6709",
      "\u4E3A",
      "\u628A",
      "\u88AB",
      "\u5C31",
      "\u4E5F",
      "\u90FD",
      "\u8FD8",
      "\u8981",
      "\u4F1A",
      "\u80FD",
      "\u53EF",
      "\u8BA9",
      "\u7ED9",
      "\u5BF9",
      "\u5230",
      "\u4ECE",
      "\u5411",
      "\u7528",
      "\u4EE5",
      "\u53CA",
      "\u7B49",
      "\u5417",
      "\u5462",
      "\u5427",
      "\u554A",
      "\u5440",
      "\u8FD9\u4E2A",
      "\u90A3\u4E2A",
      "\u8FD9\u4E9B",
      "\u90A3\u4E9B",
      "\u4E00\u4E2A",
      "\u4E00\u4E9B",
      "\u4E00\u4E0B",
      "\u4E00\u70B9",
      "\u53EF\u4EE5",
      "\u80FD\u591F",
      "\u5E94\u8BE5",
      "\u5FC5\u987B",
      "\u9700\u8981",
      "\u8FDB\u884C",
      "\u4F7F\u7528",
      "\u4EE5\u53CA",
      "\u7136\u540E",
      "\u5982\u679C",
      "\u4F46\u662F",
      "\u800C\u4E14",
      "\u6216\u8005",
      "\u5E76\u4E14",
      "\u56E0\u4E3A",
      "\u6240\u4EE5",
      "\u5173\u4E8E",
      "\u5BF9\u4E8E",
      "\u6211\u4EEC",
      "\u4F60\u4EEC",
      "\u4ED6\u4EEC",
      "\u5F53\u524D",
      "\u7528\u6237",
      "\u95EE\u9898",
      "\u65B9\u5F0F",
      "\u65F6\u5019",
      "\u5DF2\u7ECF",
      "\u4E0D\u662F",
      "\u6CA1\u6709",
      "\u901A\u8FC7",
      "\u5C3D\u91CF",
      "\u66F4\u591A",
      "\u4EC0\u4E48",
      "\u5982\u4F55",
      "\u600E\u4E48",
      "\u54EA\u4E9B",
      "\u662F\u5426",
      "\u53EA\u662F",
      "\u8FD8\u662F",
      "\u5C31\u662F",
      "\u76F4\u63A5",
      "\u771F\u6B63",
      "\u5177\u4F53",
      "\u4E3B\u8981",
      "\u76F8\u5173",
      "\u8FD9\u4E2A",
      "\u90A3\u4E2A",
      "\u80FD\u4E0D",
      "\u4E0D\u80FD",
      "the",
      "and",
      "for",
      "with",
      "this",
      "that",
      "from",
      "into",
      "your",
      "you",
      "are",
      "was",
      "were",
      "will",
      "can",
      "could",
      "should",
      "would",
      "use",
      "when",
      "what",
      "how",
      "not",
      "but",
      "its",
      "it's",
      "has",
      "have",
      "had",
      "than",
      "then",
      "also",
      "only",
      "more",
      "most",
      "all",
      "any",
      "our",
      "their",
      "they",
      "them",
      "there",
      "here"
    ]);
    const RECOMMENDATION_ALIASES = {
      "\u4E0A\u4E0B\u6587": ["\u4E0A\u4E0B\u6587", "context"],
      "\u63D0\u793A\u8BCD": ["\u63D0\u793A\u8BCD", "prompt"],
      "\u4EE3\u7801": ["\u4EE3\u7801", "code"],
      "\u6D4B\u8BD5": ["\u6D4B\u8BD5", "test"],
      "\u5BA1\u67E5": ["\u5BA1\u67E5", "review"],
      "\u8BC4\u5BA1": ["\u5BA1\u67E5", "review"],
      "\u8C03\u8BD5": ["\u8C03\u8BD5", "debug", "\u6839\u56E0"],
      "\u62A5\u9519": ["\u9519\u8BEF", "debug", "bug"],
      "\u6587\u6863": ["\u6587\u6863", "docs", "readme"],
      "\u5199\u4F5C": ["\u5199\u4F5C", "\u6587\u6863", "writing"],
      "\u7FFB\u8BD1": ["\u7FFB\u8BD1", "translat"],
      "\u56FE\u8868": ["\u56FE\u8868", "diagram"],
      "\u754C\u9762": ["\u754C\u9762", "ui", "genui"],
      "\u9875\u9762": ["\u9875\u9762", "page", "\u754C\u9762"],
      "\u6280\u80FD": ["\u6280\u80FD", "skill"],
      "\u63D2\u4EF6": ["\u63D2\u4EF6", "plugin"],
      "\u5B89\u88C5": ["\u5B89\u88C5", "install"],
      "\u8BAD\u7EC3": ["\u8BAD\u7EC3", "train", "finetune"],
      "\u6A21\u578B": ["\u6A21\u578B", "model"],
      "\u90E8\u7F72": ["\u90E8\u7F72", "deploy"],
      "\u6C99\u7BB1": ["\u6C99\u7BB1", "sandbox"],
      "\u641C\u7D22": ["\u641C\u7D22", "search"],
      "\u8BB0\u5FC6": ["\u8BB0\u5FC6", "memory"],
      "\u77E5\u8BC6\u5E93": ["\u77E5\u8BC6\u5E93", "knowledge"],
      "\u89C6\u9891": ["\u89C6\u9891", "video"],
      "\u8FDB\u5EA6": ["\u8FDB\u5EA6", "ketchup"],
      "\u590D\u76D8": ["\u590D\u76D8", "retro"],
      "\u4EA4\u63A5": ["\u4EA4\u63A5", "handoff"],
      "\u8BA1\u5212": ["\u8BA1\u5212", "plan", "spec", "ticket"],
      "\u67B6\u6784": ["\u67B6\u6784", "architecture", "design"],
      "\u91CD\u6784": ["\u91CD\u6784", "refactor", "design"],
      "\u6027\u80FD": ["\u6027\u80FD", "benchmark", "performance"],
      "\u5B89\u5168": ["\u5B89\u5168", "acl", "security"],
      "\u63D0\u4EA4": ["\u63D0\u4EA4", "pr", "commit"],
      "\u53D1\u5E03": ["\u53D1\u5E03", "pr", "badge", "release"]
    };
    function conversationContextText(chat) {
      const snapshot = chat && typeof chat === "object" ? chat : null;
      if (!snapshot || !snapshot.nodes || typeof snapshot.nodes.values !== "function") return "";
      let rawNodes;
      try {
        rawNodes = snapshot.nodes.values();
      } catch (_) {
        return "";
      }
      const blockText = (value) => {
        if (typeof value === "string") return value;
        if (!Array.isArray(value)) return "";
        return value.map((raw) => {
          if (typeof raw === "string") return raw;
          const block = raw && typeof raw === "object" ? raw : null;
          return block && (block.type === "text" || block.kind === "text") && typeof block.text === "string" ? block.text : "";
        }).join(" ");
      };
      const messages = [];
      for (const raw of Array.from(Array.isArray(rawNodes) ? rawNodes : [])) {
        const node = raw;
        if (!node || !node.data) continue;
        let text = "";
        if (node.kind === "user" || node.kind === "steering" || node.kind === "input-message") {
          text = blockText(node.data.content ?? node.data.text);
        } else if (node.kind === "assistant-step") {
          text = blockText(node.data.blocks);
        } else continue;
        text = text.trim();
        if (!text || text.includes("<skill-hub-picks>") || text.startsWith("\u4F60\u662F\u6280\u80FD\u4E2D\u5FC3\u7684\u9009\u6280\u80FD\u52A9\u624B")) continue;
        messages.push({ seq: Number(node.anchorSeq) || 0, text: text.slice(0, 1600) });
      }
      return messages.sort((a, b) => a.seq - b.seq).slice(-6).map((message) => message.text).join("\n");
    }
    function collectRecommendationTerms(text, weight, output) {
      const lower = String(text || "").toLowerCase();
      const add = (term, score) => {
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
    function rankRecommendationCandidates(draft, catalog, chat, limit = RECOMMENDATION_CANDIDATE_LIMIT) {
      const visible = catalog.skills.filter((skill) => !skill.hidden);
      if (!visible.length) return [];
      const context = conversationContextText(chat);
      const terms = /* @__PURE__ */ new Map();
      collectRecommendationTerms(draft, 2.2, terms);
      if (context) collectRecommendationTerms(context, 1, terms);
      if (!terms.size) return [];
      const categoryNames = new Map(catalog.categories.map((category) => [category.id, category.name.toLowerCase()]));
      const query = `${draft || ""}
${context}`.toLowerCase();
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
      const chosen = [];
      const names = /* @__PURE__ */ new Set();
      const take = (item) => {
        if (chosen.length < target && !names.has(item.skill.name)) {
          chosen.push(item);
          names.add(item.skill.name);
        }
      };
      for (const item of scored.slice(0, Math.max(0, target - 2))) take(item);
      const kinds = new Set(chosen.map((item) => item.skill.kind));
      for (const item of scored) {
        if (!kinds.has(item.skill.kind)) {
          take(item);
          kinds.add(item.skill.kind);
        }
      }
      for (const item of scored) take(item);
      return chosen.map((item) => item.skill.name);
    }
    function buildRecommendationPrompt(draft, catalog, avoidNames = [], candidateNames) {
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
        "\u4F60\u662F\u6280\u80FD\u4E2D\u5FC3\u9009\u6280\u80FD\u52A9\u624B\u3002\u53EA\u505A\u63A8\u8350\uFF1A\u4E0D\u6267\u884C\u4EFB\u52A1\uFF0C\u4E0D\u8C03\u7528\u6280\u80FD\u3002\u8BF7\u7ED3\u5408\u5F53\u524D\u9879\u76EE\u6587\u6863\uFF08\u53EF\u8BFB\uFF0C\u52FF\u6539\uFF09\u3001\u5BF9\u8BDD\u4E0A\u4E0B\u6587\u548C\u8F93\u5165\u6846\u8349\u7A3F\uFF0C\u4ECE\u4E0B\u9762\u4EE3\u7801\u9884\u7B5B\u7684\u5019\u9009\u4E2D\u9009 1\u20133 \u4E2A\u6700\u76F4\u63A5\u3001\u6700\u9AD8\u6548\u3001\u80FD\u63A8\u8FDB\u5F53\u524D\u4EFB\u52A1\u7684\u6280\u80FD\u3002\u5177\u4F53\u5DE5\u5177\u4F18\u5148\uFF1B\u5BA1\u67E5/\u6D4B\u8BD5\u6D41\u7A0B/\u89C4\u5212/\u590D\u76D8/\u6559\u5B66/\u8DEF\u7531\u7B49\u5143\u6280\u80FD\u53EA\u5728\u660E\u786E\u9700\u8981\u65F6\u9009\uFF0C\u4E0D\u5806\u6D41\u7A0B\u3002\u6240\u6709\u6765\u6E90\u4E00\u89C6\u540C\u4EC1\uFF0C\u4E0D\u5408\u9002\u5C31\u5C11\u9009\u6216\u8BA9 picks \u4E3A\u7A7A\u3002"
      ];
      const avoid = Array.from(new Set(avoidNames.map((name) => String(name || "").trim()).filter((name) => allowedNames.has(name))));
      if (avoid.length) lines.push(`\u4E0A\u4E00\u8F6E\u63A8\u8350\uFF08${avoid.join("\u3001")}\uFF09\u7528\u6237\u5ACC\u4E0D\u591F\u9AD8\u6548\uFF0C\u52FF\u539F\u6837\u91CD\u590D\uFF0C\u6539\u63A8\u66F4\u77ED\u94FE\u8DEF\u3002`);
      lines.push(
        `\u8F93\u5165\u6846\u8349\u7A3F\uFF1A${draftText || "\uFF08\u7A7A\uFF0C\u4F9D\u636E\u5BF9\u8BDD\u4E0E\u9879\u76EE\u4E0A\u4E0B\u6587\u63A8\u65AD\uFF09"}`,
        "\u5019\u9009\uFF08name | \u6807\u9898 | \u6765\u6E90 | \u8C03\u7528\u65B9\u5F0F | \u8BF4\u660E\uFF09\uFF1A",
        directory || "\uFF08\u65E0\u5019\u9009\uFF09",
        '\u53EA\u8F93\u51FA\u4E0B\u9762\u683C\u5F0F\uFF0C\u4E0D\u8981\u89E3\u91CA\uFF1A<skill-hub-picks>{"summary":"\u226430\u5B57","picks":[{"name":"\u5019\u9009name","reason":"\u226425\u5B57"}]}</skill-hub-picks>'
      );
      return lines.join("\n");
    }
    function parseRecommendationReply(text, catalog) {
      const source = String(text || "");
      const tagged = Array.from(source.matchAll(/<skill-hub-picks>\s*([\s\S]*?)\s*<\/skill-hub-picks>/gi));
      const fenced = Array.from(source.matchAll(/```(?:skill-hub-picks|skillhub-picks)\s*\r?\n([\s\S]*?)```/gi));
      const block = tagged.length ? tagged[tagged.length - 1][1] : fenced.length ? fenced[fenced.length - 1][1] : void 0;
      if (block === void 0) return null;
      let raw = String(block).trim().replace(/^```(?:json|jsonc)?\s*/i, "").replace(/```\s*$/, "").trim();
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (_) {
        return { summary: "", picks: [], valid: false };
      }
      const root = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
      const rawPicks = Array.isArray(parsed) ? parsed : root && Array.isArray(root.picks) ? root.picks : root && Array.isArray(root.recommendations) ? root.recommendations : null;
      if (!rawPicks) return { summary: "", picks: [], valid: false };
      const available = (catalog ? catalog.skills : []).filter((skill) => !skill.hidden);
      const byName = new Map(available.map((skill) => [skill.name, skill]));
      const byTitle = new Map(available.map((skill) => [skill.title, skill]));
      const seen = /* @__PURE__ */ new Set();
      const picks = [];
      for (const rawPick of rawPicks) {
        if (picks.length >= 3) break;
        const entry = typeof rawPick === "string" ? { name: rawPick, reason: "" } : rawPick && typeof rawPick === "object" ? rawPick : null;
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
    function syncRecommendationFromConversation(chat) {
      const rec = G.recommendation;
      if (!rec || rec.status !== "waiting") return;
      const replies = assistantRepliesFromChat(chat);
      const fresh = replies.filter((reply) => reply.seq > rec.baselineSeq && (reply.time === 0 || reply.time >= rec.startedAt - 2e3));
      const candidateCatalog = G.catalog && rec.candidateNames.length ? { ...G.catalog, skills: G.catalog.skills.filter((skill) => rec.candidateNames.includes(skill.name)) } : G.catalog;
      let parsedResult = null;
      for (const reply of fresh) {
        if (reply.status !== "settled") continue;
        const parsed = parseRecommendationReply(reply.text, candidateCatalog);
        if (parsed) parsedResult = parsed;
      }
      if (parsedResult) {
        if (recommendationTimer) {
          clearTimeout(recommendationTimer);
          recommendationTimer = void 0;
        }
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
          rec.error = "Agent \u5DF2\u56DE\u590D\uFF0C\u4F46\u63A8\u8350\u5757\u91CC\u7684\u6280\u80FD\u540D\u90FD\u4E0D\u5728\u5F53\u524D\u76EE\u5F55\u4E2D\uFF0C\u65E0\u6CD5\u5E94\u7528\u3002\u8BF7\u518D\u70B9\u4E00\u6B21\u300C\u5E2E\u6211\u9009\u300D\u3002";
          rec.active = false;
        }
        return;
      }
      const settled = fresh.filter((reply) => reply.status === "settled" && !reply.hasToolCall && reply.text.trim().length > 0);
      const latest = settled[settled.length - 1];
      if (latest && !/<skill-hub-picks>|```(?:skill-hub-picks|skillhub-picks)/i.test(latest.text)) {
        if (recommendationTimer) {
          clearTimeout(recommendationTimer);
          recommendationTimer = void 0;
        }
        rec.status = "error";
        rec.error = "Agent \u5DF2\u56DE\u590D\uFF0C\u4F46\u6CA1\u6709\u8FD4\u56DE\u7EA6\u5B9A\u7684\u63A8\u8350\u683C\u5F0F\u3002\u8BF7\u518D\u70B9\u4E00\u6B21\u300C\u5E2E\u6211\u9009\u300D\u91CD\u8BD5\u3002";
        rec.active = false;
      }
    }
    function clearRecommendation() {
      if (recommendationTimer) {
        clearTimeout(recommendationTimer);
        recommendationTimer = void 0;
      }
      G.recommendation = null;
      emit();
    }
    function requestSkillPicks() {
      if (G.recommendation?.status === "waiting") return;
      const catalog = G.catalog;
      if (!catalog) {
        notify("\u6280\u80FD\u76EE\u5F55\u8FD8\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", "error");
        return;
      }
      const draft = String(G.draft || "").trim() || (G.recommendation?.draftUsed || "");
      const previousPicks = G.recommendation?.status === "done" ? G.recommendation.picks.map((pick) => pick.name) : [];
      const candidateNames = rankRecommendationCandidates(draft, catalog, conversationSnapshot, RECOMMENDATION_CANDIDATE_LIMIT);
      const requestId = (G.recommendation?.requestId || 0) + 1;
      const baselineSeq = assistantRepliesFromChat(conversationSnapshot).reduce((max, reply) => Math.max(max, reply.seq), 0);
      if (!candidateNames.length) {
        if (recommendationTimer) {
          clearTimeout(recommendationTimer);
          recommendationTimer = void 0;
        }
        const hasSignal = Boolean(draft || conversationContextText(conversationSnapshot).trim());
        G.recommendation = {
          status: "done",
          picks: [],
          summary: hasSignal ? "\u4EE3\u7801\u9884\u7B5B\u6CA1\u6709\u627E\u5230\u4E0E\u5F53\u524D\u4E0A\u4E0B\u6587\u660E\u663E\u5339\u914D\u7684\u6280\u80FD\uFF0C\u8FD9\u6B21\u6CA1\u6709\u8C03\u7528 Agent\uFF0C\u8282\u7701\u4E86\u4E0A\u4E0B\u6587\u3002\u53EF\u4EE5\u8865\u5145\u66F4\u5177\u4F53\u7684\u9700\u6C42\u6216\u67E5\u770B\u5168\u90E8\u6280\u80FD\u3002" : "\u8F93\u5165\u6846\u4E3A\u7A7A\uFF0C\u5BF9\u8BDD\u4E0A\u4E0B\u6587\u4E5F\u4E0D\u8DB3\u4EE5\u5224\u65AD\u9700\u6C42\uFF0C\u8FD9\u6B21\u6CA1\u6709\u8C03\u7528 Agent\u3002\u5148\u5199\u4E0B\u4F60\u60F3\u505A\u7684\u4E8B\u518D\u70B9\u300C\u5E2E\u6211\u9009\u300D\u3002",
          error: null,
          baselineSeq,
          startedAt: Date.now(),
          requestId,
          active: true,
          draftUsed: draft,
          candidateNames: [],
          candidateCount: 0
        };
        G.activeCat = "all";
        G.activeTag = "all";
        G.query = "";
        G.showHidden = false;
        emit();
        return;
      }
      const actions = G.composerActions;
      if (!actions || typeof actions.setDraft !== "function") {
        notify("\u5F53\u524D\u8F93\u5165\u6846\u4E0D\u53EF\u7528\uFF0C\u65E0\u6CD5\u628A\u8BF7\u6C42\u53D1\u7ED9 Agent\u3002", "error");
        return;
      }
      const prompt = buildRecommendationPrompt(draft, catalog, previousPicks, candidateNames);
      const state = { status: "waiting", picks: [], summary: "", error: null, baselineSeq, startedAt: Date.now(), requestId, active: false, draftUsed: draft, candidateNames, candidateCount: candidateNames.length };
      G.recommendation = state;
      if (recommendationTimer) {
        clearTimeout(recommendationTimer);
        recommendationTimer = void 0;
      }
      try {
        actions.setDraft(prompt);
        actions.persistDraft?.();
      } catch (error) {
        state.status = "error";
        state.error = "\u65E0\u6CD5\u628A\u8BF7\u6C42\u5199\u8FDB\u8F93\u5165\u6846\uFF1A" + (error instanceof Error ? error.message : "\u672A\u77E5\u9519\u8BEF");
        emit();
        return;
      }
      if (typeof actions.submit !== "function") {
        G.recommendation = null;
        notify("\u9009\u6280\u80FD\u8BF7\u6C42\u5DF2\u653E\u8FDB\u8F93\u5165\u6846\uFF0C\u8BF7\u6309 Enter \u53D1\u9001\u7ED9 Agent\u3002", "info");
        emit();
        return;
      }
      try {
        actions.submit();
      } catch (error) {
        state.status = "error";
        state.error = "\u65E0\u6CD5\u628A\u8BF7\u6C42\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD\uFF1A" + (error instanceof Error ? error.message : "\u672A\u77E5\u9519\u8BEF");
        emit();
        return;
      }
      recommendationTimer = setTimeout(() => {
        const current = G.recommendation;
        if (current && current.requestId === requestId && current.status === "waiting") {
          current.status = "error";
          current.error = "\u7B49\u5F85 Agent \u56DE\u590D\u8D85\u65F6\u3002\u8BF7\u786E\u8BA4\u5F53\u524D\u4F1A\u8BDD\u6CA1\u6709\u88AB\u963B\u585E\uFF0C\u518D\u70B9\u4E00\u6B21\u300C\u5E2E\u6211\u9009\u300D\u3002";
          current.active = false;
          emit();
        }
      }, 12e4);
      emit();
    }
    function centerPanel(viewWidth, viewHeight) {
      const width = Math.max(0, Math.min(900, viewWidth - 16));
      const height = Math.max(0, Math.min(640, viewHeight - 24));
      return { left: (viewWidth - width) / 2, bottom: (viewHeight - height) / 2, width, height };
    }
    function useCenteredPosition(active) {
      const [pos, setPos] = useState(null);
      useLayoutEffect(() => {
        if (!active) {
          setPos(null);
          return void 0;
        }
        let frame = null;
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
        const schedule = () => {
          if (frame === null) frame = requestAnimationFrame(() => {
            frame = null;
            compute();
          });
        };
        window.addEventListener("resize", schedule);
        return () => {
          window.removeEventListener("resize", schedule);
          if (frame !== null) cancelAnimationFrame(frame);
        };
      }, [active]);
      return pos;
    }
    function PickerPortal(props) {
      const g = useStore();
      let liveDraft = "";
      try {
        if (typeof props.useInput === "function") liveDraft = props.useInput((state) => state && typeof state.draft === "string" ? state.draft : "");
      } catch (_) {
        liveDraft = G.draft || "";
      }
      G.draft = typeof liveDraft === "string" ? liveDraft : "";
      let sessionState = null;
      try {
        if (typeof props.useSession === "function") sessionState = props.useSession((state) => state || null);
      } catch (_) {
        sessionState = null;
      }
      let chatSnapshot = null;
      try {
        if (typeof props.useConversation === "function") chatSnapshot = props.useConversation((state) => {
          try {
            return state && state.views && typeof state.views.get === "function" ? state.views.get("chat") : null;
          } catch (_) {
            return null;
          }
        });
      } catch (_) {
        chatSnapshot = null;
      }
      conversationSnapshot = chatSnapshot || null;
      syncRecommendationFromConversation(chatSnapshot);
      if (props.inputActions) G.composerActions = props.inputActions;
      const meta = sessionState && sessionState.meta && typeof sessionState.meta === "object" ? sessionState.meta : {};
      const sessionHeader = sessionState && sessionState.header && typeof sessionState.header === "object" ? sessionState.header : {};
      const workspace = sessionState && sessionState.workspace && typeof sessionState.workspace === "object" ? sessionState.workspace : {};
      const cwd = [props.cwd, props.workspaceRoot, workspace.root, workspace.path, sessionState && sessionState.cwd, meta.cwd, sessionHeader.cwd].find((value) => typeof value === "string" && value) || null;
      useEffect(() => {
        if (typeof cwd === "string" && cwd && cwd !== G.cwd) {
          G.cwd = cwd;
          reloadCatalog({ force: true });
        }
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
        if (!open) return void 0;
        const onKey = (event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          if (G.editor) requestLeaveEditor();
          else closePicker();
        };
        const onDown = (event) => {
          const target = event.target;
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
        const editorPanel = h(
          "div",
          {
            className: "skh-root skh-picker skh-editor-panel",
            role: "dialog",
            "aria-label": "\u7F16\u8F91\u6280\u80FD",
            "aria-modal": "true",
            "data-dsh-skill-hub-picker": "",
            "data-dsh-skill-hub-editor": "",
            style: pos ? { left: pos.left, bottom: pos.bottom, width: pos.width, height: pos.height } : { left: 0, bottom: 0, width: 900, height: 640, visibility: "hidden" }
          },
          h(SkillEditor, {
            session: g.editor,
            onBack: requestLeaveEditor,
            onRetry: retryEditor,
            onChangeContent: changeEditorContent,
            onMetaChange: changeEditorMeta,
            onModeChange: changeEditorMode,
            onTranslate: (field) => {
              void translateEditorField(field);
            },
            onSelectFile: selectEditorFile,
            onSave: () => {
              void saveEditor();
            },
            onContinue: continueEditing,
            onDiscard: discardEditing
          }),
          h(Toast, null)
        );
        return h(Portal, null, editorPanel);
      }
      const catalog = g.catalog;
      const { categories, visible, hiddenSkills, hiddenCount, showingRemoved, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible, recommendationActive } = browseModel(catalog, g);
      const pageSize = showingRemoved ? hiddenCount : totalVisible;
      const hasFilter = Boolean(needle) || activeId !== "all" || activeTag !== "all" || recommendationActive;
      const resetFilters = () => {
        G.query = "";
        G.activeCat = "all";
        G.activeTag = "all";
        if (G.recommendation?.active) clearRecommendation();
        else emit();
      };
      const toggleRemoved = () => {
        G.showHidden = !G.showHidden;
        G.activeCat = "all";
        G.activeTag = "all";
        emit();
      };
      async function runAction(key, path, body2, success, after) {
        if (busyRef.current) return;
        busyRef.current = true;
        setBusy(true);
        try {
          await api(path, body2);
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
      const header = h(
        "div",
        { className: "skh-p-head" },
        h(
          "div",
          { className: "skh-brand" },
          h("span", { className: "skh-brandmark" }, h(Icon, { name: "hub", size: 20, weight: 2 })),
          h("span", { className: "skh-brand-text" }, h("strong", null, "\u6280\u80FD\u4E2D\u5FC3"), h("small", null, "\u6309\u573A\u666F\u627E\u6280\u80FD\uFF0C\u4E00\u53E5\u8BDD\u5F00\u59CB\u5E72\u6D3B"))
        ),
        h(
          "label",
          { className: "skh-search" },
          h(Icon, { name: "search", size: 16 }),
          h("input", {
            type: "text",
            value: g.query,
            autoFocus: true,
            spellCheck: false,
            placeholder: "\u641C\u4E00\u641C\uFF1A\u8C03\u89C6\u9891\u3001\u67E5\u6839\u56E0\u3001\u5199\u6587\u6863\u3001\u505A\u56FE\u8868\u2026",
            "aria-label": "\u641C\u7D22\u6280\u80FD",
            onChange: (event) => {
              G.query = event.target.value;
              emit();
            }
          }),
          g.query ? h("button", { type: "button", className: "skh-search-clear", "aria-label": "\u6E05\u7A7A\u641C\u7D22", onClick: () => {
            G.query = "";
            emit();
          } }, h(Icon, { name: "x", size: 13 })) : null
        ),
        h("button", { type: "button", className: "skh-iconbtn skh-picker-close", "aria-label": "\u5173\u95ED\u6280\u80FD\u4E2D\u5FC3", onClick: requestClosePicker }, h(Icon, { name: "x", size: 17 }))
      );
      let tagbar = null;
      if (catalog && !g.showHidden) {
        const tagButtons = [
          h("button", {
            type: "button",
            className: "skh-filterchip" + (activeTag === "all" ? " is-active" : ""),
            "aria-pressed": activeTag === "all",
            onClick: () => {
              G.activeTag = "all";
              emit();
            }
          }, h("span", { className: "skh-tagdot" }), h("span", null, "\u5168\u90E8"), h("span", { className: "skh-filterchip-count" }, scoped.length))
        ];
        for (const tag of tags) {
          tagButtons.push(h("button", {
            key: tag.id,
            type: "button",
            "aria-pressed": activeTag === tag.id,
            className: "skh-filterchip" + (activeTag === tag.id ? " is-active" : ""),
            style: { "--skh-tag-color": tag.color, "--skh-tag-soft": tag.soft },
            title: `\u53EA\u770B\u300C${tag.label}\u300D\u6807\u7B7E${tag.count === 0 && tag.total > 0 ? "\uFF08\u5F53\u524D\u7B5B\u9009\u4E0B\u6CA1\u6709\u7ED3\u679C\uFF09" : ""}`,
            onClick: () => {
              G.activeTag = activeTag === tag.id ? "all" : tag.id;
              emit();
            }
          }, h("span", { className: "skh-tagdot" }), h("span", null, tag.label), h("span", { className: "skh-filterchip-count" }, tag.count)));
        }
        if (activeTag !== "all" || needle || activeId !== "all") {
          tagButtons.push(h("button", { type: "button", className: "skh-filterclear", onClick: resetFilters }, "\u6E05\u7A7A\u7B5B\u9009"));
        }
        const picking = g.recommendation?.status === "waiting";
        tagbar = h(
          "div",
          { className: "skh-tagbar", role: "group", "aria-label": "\u6309\u6807\u7B7E\u7B5B\u9009\u6280\u80FD" },
          h("span", { className: "skh-tagbar-label" }, "\u6807\u7B7E\u7B5B\u9009"),
          h("div", { className: "skh-tagfilters" }, tagButtons),
          h(
            "button",
            {
              type: "button",
              className: "skh-pickbtn" + (picking ? " is-busy" : ""),
              disabled: g.loading || picking,
              title: "\u8BA9 Agent \u7ED3\u5408\u9879\u76EE\u6587\u6863\u3001\u5BF9\u8BDD\u4E0A\u4E0B\u6587\u548C\u8F93\u5165\u6846\u8349\u7A3F\uFF0C\u6311\u51FA\u5F53\u524D\u6700\u5408\u9002\u7684\u6280\u80FD",
              "aria-label": "\u5E2E\u6211\u9009\u6280\u80FD",
              "data-skh-action": "ai-pick",
              onClick: requestSkillPicks
            },
            h(Icon, { name: picking ? "clock" : "sparkles", size: 14 }),
            h("span", null, picking ? "\u6B63\u5728\u5206\u6790\u2026" : g.recommendation?.status === "done" ? "\u91CD\u65B0\u5E2E\u6211\u9009" : "\u5E2E\u6211\u9009")
          )
        );
      }
      let recommendationBar = null;
      if (catalog && !g.showHidden && g.recommendation) {
        const rec = g.recommendation;
        if (rec.status === "waiting") {
          recommendationBar = h(
            "div",
            { className: "skh-recbar is-waiting", role: "status", "data-skh-recommendation": "waiting" },
            h("span", { className: "skh-spinner" }),
            h(
              "div",
              { className: "skh-recbar-text" },
              h("strong", null, `\u4EE3\u7801\u5DF2\u9884\u7B5B ${rec.candidateCount} \u4E2A\u5019\u9009\uFF0CAgent \u6B63\u5728\u51B3\u5B9A\u6700\u503C\u5F97\u7684 1\u20133 \u4E2A\u2026`),
              h("span", null, `\u672C\u5730\u4EE3\u7801\u5148\u4ECE ${catalog.skills.filter((skill) => !skill.hidden).length} \u4E2A\u53EF\u7528\u6280\u80FD\u4E0E\u5BF9\u8BDD\u4E0A\u4E0B\u6587\u4E2D\u53EC\u56DE\u5E76\u538B\u7F29\u5019\u9009\uFF0C\u53EA\u628A\u7CBE\u7B80\u5217\u8868\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD\uFF1B\u5B8C\u6574\u76EE\u5F55\u4E0D\u4F1A\u8FDB\u5165\u4E0A\u4E0B\u6587\u3002`)
            )
          );
        } else if (rec.status === "error") {
          recommendationBar = h(
            "div",
            { className: "skh-recbar is-error", role: "alert", "data-skh-recommendation": "error" },
            h("span", { className: "skh-recbar-icon" }, h(Icon, { name: "alert", size: 15 })),
            h(
              "div",
              { className: "skh-recbar-text" },
              h("strong", null, "\u8FD9\u6B21\u6CA1\u80FD\u5B8C\u6210\u6311\u9009"),
              h("span", null, rec.error || "\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002")
            ),
            h(
              "div",
              { className: "skh-recbar-actions" },
              h("button", { type: "button", className: "skh-recbtn is-primary", "data-skh-action": "pick-retry", onClick: requestSkillPicks }, h(Icon, { name: "refresh", size: 13 }), "\u91CD\u8BD5"),
              h("button", { type: "button", className: "skh-recbtn", "data-skh-action": "pick-clear", onClick: clearRecommendation }, "\u6536\u8D77")
            )
          );
        } else if (rec.status === "done") {
          recommendationBar = h(
            "div",
            { className: "skh-recbar is-done", role: "status", "data-skh-recommendation": "done" },
            h("span", { className: "skh-recbar-icon" }, h(Icon, { name: "sparkles", size: 15 })),
            h(
              "div",
              { className: "skh-recbar-text" },
              h("strong", null, rec.picks.length ? `Agent \u4E3A\u4F60\u6311\u4E86 ${rec.picks.length} \u4E2A\u6280\u80FD` : "\u73B0\u6709\u6280\u80FD\u91CC\u6CA1\u6709\u7279\u522B\u5339\u914D\u7684"),
              h("span", null, rec.summary || (rec.picks.length ? "\u5DF2\u6309\u5F53\u524D\u9879\u76EE\u3001\u4E0A\u4E0B\u6587\u4E0E\u8F93\u5165\u6846\u5185\u5BB9\u7B5B\u51FA\u6700\u76F8\u5173\u7684\u6280\u80FD\u3002" : "Agent \u770B\u5B8C\u5168\u90E8\u6765\u6E90\u7684\u6280\u80FD\u540E\u8BA4\u4E3A\u6CA1\u6709\u8DB3\u591F\u5339\u914D\u7684\u9879\uFF0C\u53EF\u4EE5\u67E5\u770B\u5168\u90E8\u6280\u80FD\u624B\u52A8\u6311\u9009\u3002"))
            ),
            h(
              "div",
              { className: "skh-recbar-actions" },
              h("button", { type: "button", className: "skh-recbtn", "data-skh-action": "pick-all", onClick: clearRecommendation }, "\u67E5\u770B\u5168\u90E8\u6280\u80FD"),
              h("button", { type: "button", className: "skh-recbtn is-primary", "data-skh-action": "pick-again", onClick: requestSkillPicks }, h(Icon, { name: "refresh", size: 13 }), "\u91CD\u65B0\u5E2E\u6211\u9009")
            )
          );
        }
      }
      let body;
      if (!catalog && g.loading) {
        body = h(
          "div",
          { className: "skh-center skh-loading" },
          h("div", { className: "skh-spinner" }),
          h("strong", null, "\u6B63\u5728\u6574\u7406\u6280\u80FD\u2026"),
          h("span", null, "\u4ECE DSH \u8BFB\u53D6\u5F53\u524D\u5DF2\u52A0\u8F7D\u7684\u5168\u90E8\u6280\u80FD")
        );
      } else if (!catalog && g.error) {
        body = h(
          "div",
          { className: "skh-center skh-error" },
          h("span", { className: "skh-error-icon" }, h(Icon, { name: "alert", size: 26 })),
          h("strong", null, "\u6682\u65F6\u8BFB\u4E0D\u5230\u6280\u80FD\u5217\u8868"),
          h("span", null, g.error),
          h("button", { type: "button", className: "skh-btn skh-btn-primary", onClick: () => reloadCatalog({ force: true }) }, h(Icon, { name: "refresh", size: 15 }), "\u91CD\u65B0\u52A0\u8F7D")
        );
      } else if (!catalog) {
        body = h("div", { className: "skh-center skh-loading" }, h("div", { className: "skh-spinner" }), h("strong", null, "\u6B63\u5728\u6574\u7406\u6280\u80FD\u2026"));
      } else {
        const asideCategories = showingRemoved ? categories.map((category) => ({ ...category, count: hiddenSkills.filter((skill) => skill.categoryId === category.id).length })).filter((category) => category.count > 0) : categories.filter((category) => category.visibleCount > 0);
        const aside = h(
          "aside",
          { className: "skh-p-aside" },
          h("div", { className: "skh-side-label" }, showingRemoved ? "\u5DF2\u5378\u8F7D\u7684\u6280\u80FD" : "\u6309\u4F7F\u7528\u573A\u666F\u6D4F\u89C8"),
          h(
            "button",
            {
              type: "button",
              className: "skh-catbtn" + (activeId === "all" ? " is-active" : ""),
              style: { "--skh-cat": "#4F6EF7", "--skh-cat-soft": "rgba(79,110,247,.12)" },
              onClick: () => {
                G.activeCat = "all";
                emit();
              }
            },
            h("span", { className: "skh-catbtn-icon" }, h(Icon, { name: showingRemoved ? "undo" : "layers", size: 16 })),
            h("span", { className: "skh-catbtn-name" }, showingRemoved ? "\u5168\u90E8\u5DF2\u5378\u8F7D" : "\u5168\u90E8\u6280\u80FD"),
            h("span", { className: "skh-catbtn-count" }, pageSize)
          ),
          asideCategories.map((category) => {
            const tone = toneFor(catalog, category.id);
            return h(
              "button",
              {
                key: category.id,
                type: "button",
                className: "skh-catbtn" + (activeId === category.id ? " is-active" : ""),
                style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft },
                onClick: () => {
                  G.activeCat = category.id;
                  emit();
                }
              },
              h("span", { className: "skh-catbtn-icon" }, h(Icon, { name: category.icon, size: 16 })),
              h("span", { className: "skh-catbtn-name" }, category.name),
              h("span", { className: "skh-catbtn-count" }, showingRemoved ? category.count : category.visibleCount)
            );
          }),
          h(
            "div",
            { className: "skh-aside-tip" },
            h("span", { className: "skh-aside-tip-icon" }, h(Icon, { name: "mouse", size: 16 })),
            h("span", null, "\u70B9\u4E00\u4E0B\u5361\u7247\uFF0C\u628A ", h("code", null, "/\u547D\u4EE4"), " \u63D2\u5230\u8F93\u5165\u6846\u5149\u6807\u5904\uFF0C\u518D\u8865\u4E0A\u4F60\u7684\u4EFB\u52A1\u5C31\u884C\u3002")
          )
        );
        const heading = showingRemoved ? h(
          "span",
          { className: "skh-main-titlewrap" },
          h("span", { className: "skh-main-icon skh-main-icon-removed" }, h(Icon, { name: "undo", size: 18 })),
          h("span", null, h("strong", null, "\u5DF2\u5378\u8F7D\u7684\u6280\u80FD"), h("small", null, filterNotes.length ? filterNotes.join(" \xB7 ") : "\u53EA\u662F\u4ECE\u8FD9\u91CC\u6536\u8D77\uFF0C\u6280\u80FD\u548C\u6587\u4EF6\u90FD\u8FD8\u5728\uFF1B\u968F\u65F6\u53EF\u4EE5\u6062\u590D\u3002"))
        ) : activeCategory ? h(
          "span",
          { className: "skh-main-titlewrap" },
          h("span", { className: "skh-main-icon", style: { color: activeTone.color, background: activeTone.soft } }, h(Icon, { name: activeCategory.icon, size: 19 })),
          h("span", null, h("strong", null, activeCategory.name), h("small", null, filterNotes.length ? filterNotes.join(" \xB7 ") : activeCategory.description || "\u8FD9\u4E2A\u573A\u666F\u4E0B\u7684\u6280\u80FD"))
        ) : h(
          "span",
          { className: "skh-main-titlewrap" },
          h("span", { className: "skh-main-icon skh-main-icon-all" }, h(Icon, { name: "hub", size: 19 })),
          h("span", null, h("strong", null, filterNotes.length ? `\u627E\u5230 ${matches.length} \u4E2A\u76F8\u5173\u6280\u80FD` : "\u5168\u90E8\u6280\u80FD\uFF0C\u6309\u573A\u666F\u6392\u597D"), h("small", null, filterNotes.length ? filterNotes.join(" \xB7 ") : "\u9009\u4E00\u4E2A\u6700\u8D34\u8FD1\u773C\u4E0B\u4EFB\u52A1\u7684\uFF0C\u4E0D\u7528\u8BB0\u547D\u4EE4\u540D"))
        );
        const mainHead = h(
          "div",
          { className: "skh-main-head" },
          heading,
          h(
            "div",
            { className: "skh-main-actions" },
            h("span", { className: "skh-main-meta" }, g.loading ? "\u6B63\u5728\u5237\u65B0\u2026" : showingRemoved ? `${matches.length} \u4E2A\u53EF\u6062\u590D` : `${matches.length} \u4E2A\u53EF\u7528`),
            hiddenCount > 0 || showingRemoved ? h(
              "button",
              { type: "button", className: "skh-hidden-toggle" + (showingRemoved ? " is-active" : ""), "aria-pressed": showingRemoved, onClick: toggleRemoved },
              h(Icon, { name: showingRemoved ? "undo" : "trash", size: 13 }),
              showingRemoved ? "\u8FD4\u56DE\u6280\u80FD" : `\u5DF2\u5378\u8F7D ${hiddenCount}`
            ) : null
          )
        );
        let content;
        const noRecommendationPick = recommendationActive && g.recommendation?.picks.length === 0;
        if (!matches.length) {
          content = h(
            "div",
            { className: "skh-center skh-empty" },
            h("span", { className: "skh-empty-art" }, h(Icon, { name: showingRemoved ? "undo" : noRecommendationPick ? "sparkles" : "search", size: 28 })),
            h("strong", null, showingRemoved ? "\u8FD9\u91CC\u6CA1\u6709\u5DF2\u5378\u8F7D\u7684\u6280\u80FD" : noRecommendationPick ? "\u73B0\u6709\u6280\u80FD\u90FD\u4E0D\u592A\u5339\u914D\u5F53\u524D\u9700\u6C42" : filterNotes.length ? "\u6CA1\u6709\u540C\u65F6\u7B26\u5408\u8FD9\u4E9B\u6761\u4EF6\u7684\u6280\u80FD" : activeId !== "all" ? "\u8FD9\u4E2A\u573A\u666F\u6682\u65F6\u8FD8\u6CA1\u6709\u53EF\u89C1\u6280\u80FD" : "\u6CA1\u6709\u627E\u5230\u5339\u914D\u7684\u6280\u80FD"),
            h("span", null, showingRemoved ? "\u6362\u4E2A\u5173\u952E\u8BCD\u6216\u5206\u7C7B\u770B\u770B\uFF1B\u6062\u590D\u540E\u4F1A\u56DE\u5230\u5BF9\u5E94\u7684\u573A\u666F\u91CC\u3002" : noRecommendationPick ? g.recommendation?.summary || "Agent \u770B\u5B8C\u5168\u90E8\u6765\u6E90\u7684\u6280\u80FD\u540E\u6CA1\u6709\u627E\u5230\u8DB3\u591F\u5339\u914D\u7684\u9879\uFF0C\u53EF\u4EE5\u67E5\u770B\u5168\u90E8\u6280\u80FD\u624B\u52A8\u6311\u9009\u3002" : "\u53EF\u4EE5\u6362\u4E2A\u5173\u952E\u8BCD\u3001\u6807\u7B7E\u6216\u573A\u666F\uFF0C\u6216\u5230\u201C\u5DF2\u5378\u8F7D\u201D\u91CC\u6062\u590D\u6280\u80FD\u3002"),
            hasFilter ? h("button", { type: "button", className: "skh-btn", onClick: resetFilters }, h(Icon, { name: "refresh", size: 15 }), noRecommendationPick ? "\u67E5\u770B\u5168\u90E8\u6280\u80FD" : "\u6E05\u7A7A\u7B5B\u9009") : null
          );
        } else {
          content = groups.map((group) => {
            const groupTone = toneFor(catalog, group.category.id);
            return h(
              "section",
              { key: group.category.id, className: "skh-group" },
              h(
                "div",
                { className: "skh-group-head" },
                h("span", { className: "skh-group-dot", style: { background: groupTone.color } }),
                h("strong", null, group.category.name),
                h("span", { className: "skh-group-count" }, group.items.length),
                group.category.description ? h("small", null, group.category.description) : null
              ),
              h("div", { className: "skh-cards" }, group.items.map((skill, index) => {
                const skillTone = toneFor(catalog, skill.categoryId);
                const label = skill.title;
                const pickIndex = recommendationActive && g.recommendation ? g.recommendation.picks.findIndex((pick) => pick.name === skill.name) : -1;
                const recommendation = pickIndex >= 0 && g.recommendation ? { rank: pickIndex + 1, reason: g.recommendation.picks[pickIndex].reason } : null;
                return h(SkillCard, {
                  key: skill.name,
                  skill,
                  category: group.category,
                  categories: catalog.categories,
                  tone: skillTone,
                  busy: busy || g.loading,
                  recommendation,
                  canMoveUp: index > 0,
                  canMoveDown: index < group.items.length - 1,
                  onPick: () => chooseSkill(skill),
                  onEdit: () => openEditor(skill),
                  onMove: (direction) => {
                    const neighbor = group.items[index + direction];
                    if (neighbor) void runAction("move:" + skill.name, "/skill/reorder", { name: skill.name, target: neighbor.name });
                  },
                  onCategory: (categoryId) => {
                    if (categoryId === skill.categoryId) return;
                    const target = catalog.categories.find((item) => item.id === categoryId);
                    void runAction("category:" + skill.name, "/skill/update", { name: skill.name, patch: { categoryId } }, `\u5DF2\u79FB\u5230\u300C${target ? target.name : categoryId}\u300D`);
                  },
                  onRemove: () => {
                    void runAction("remove:" + skill.name, "/skill/update", { name: skill.name, patch: { hidden: true } }, `\u5DF2\u5378\u8F7D\u300C${label}\u300D\uFF0C\u53EF\u5728\u201C\u5DF2\u5378\u8F7D\u201D\u4E2D\u6062\u590D`);
                  },
                  onRestore: () => {
                    const leaving = showingRemoved && hiddenCount === 1;
                    void runAction("restore:" + skill.name, "/skill/update", { name: skill.name, patch: { hidden: false } }, `\u5DF2\u6062\u590D\u300C${label}\u300D`, () => {
                      if (leaving) {
                        G.showHidden = false;
                        G.activeCat = "all";
                        G.activeTag = "all";
                      }
                    });
                  }
                });
              }))
            );
          });
        }
        body = h("div", { className: "skh-p-body" }, aside, h("main", { className: "skh-p-main" }, mainHead, h("div", { className: "skh-p-scroll" }, content)));
      }
      const panel = h("div", {
        className: "skh-root skh-picker",
        role: "dialog",
        "aria-label": "\u6280\u80FD\u4E2D\u5FC3",
        "data-dsh-skill-hub-picker": "",
        style: pos ? { left: pos.left, bottom: pos.bottom, width: pos.width, height: pos.height } : { left: 0, bottom: 0, width: 900, height: 640, visibility: "hidden" }
      }, header, tagbar, recommendationBar, catalog ? body : h("div", { className: "skh-p-onlybody" }, body), h(Toast, null));
      return h(Portal, null, panel);
    }
    function buildEditorTree(files) {
      const roots = [];
      const directories = /* @__PURE__ */ new Map();
      const ensureDirectory = (directoryPath) => {
        const existing = directories.get(directoryPath);
        if (existing) return existing;
        const name = directoryPath.split("/").pop() || directoryPath;
        const node = { name, path: directoryPath, directory: true, children: [] };
        directories.set(directoryPath, node);
        const parentPath = directoryPath.includes("/") ? directoryPath.slice(0, directoryPath.lastIndexOf("/")) : "";
        (parentPath ? ensureDirectory(parentPath).children : roots).push(node);
        return node;
      };
      for (const entry of files) {
        if (entry.type === "directory") {
          ensureDirectory(entry.path);
          continue;
        }
        const node = { name: entry.path.split("/").pop() || entry.path, path: entry.path, directory: false, file: entry, children: [] };
        const parentPath = entry.path.includes("/") ? entry.path.slice(0, entry.path.lastIndexOf("/")) : "";
        (parentPath ? ensureDirectory(parentPath).children : roots).push(node);
      }
      const order = (nodes) => {
        nodes.sort((a, b) => Number(b.directory) - Number(a.directory) || a.name.localeCompare(b.name, "en"));
        for (const node of nodes) if (node.directory) order(node.children);
      };
      order(roots);
      return roots;
    }
    function formatFileSize(bytes) {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
      return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    }
    function editorFileIcon(filePath) {
      const lower = filePath.toLowerCase();
      if (/\.(md|markdown|mdx|txt|rst)$/.test(lower)) return "file";
      if (/\.(js|ts|tsx|jsx|mjs|cjs|py|sh|bash|ps1|go|rs|java|rb|php|css|html|xml|sql)$/.test(lower)) return "code";
      if (/\.(json|ya?ml|toml|ini|env)$/.test(lower)) return "sliders";
      return "file";
    }
    function editorProseFile(filePath) {
      return /\.(md|markdown|mdx|txt|rst)$/i.test(filePath);
    }
    function SkillEditor(props) {
      const s = props.session;
      const dirty = editorDirty(s);
      const busy = editorBusy(s);
      const structuredMeta = s.main && s.mode === "structured" ? s.metadata : null;
      const descriptionLength = structuredMeta ? [...structuredMeta.description.trim()].length : 0;
      const whenLength = structuredMeta ? [...structuredMeta.whenToUse.trim()].length : 0;
      const descriptionProblem = structuredMeta ? !structuredMeta.description.trim() ? "\u6280\u80FD\u63CF\u8FF0\u4E0D\u80FD\u4E3A\u7A7A\u3002" : descriptionLength > 1024 ? "\u6280\u80FD\u63CF\u8FF0\u4E0D\u80FD\u8D85\u8FC7 1024 \u4E2A\u5B57\u7B26\u3002" : null : null;
      const whenProblem = structuredMeta && whenLength > 1024 ? "\u8865\u5145\u9002\u7528\u65F6\u673A\u4E0D\u80FD\u8D85\u8FC7 1024 \u4E2A\u5B57\u7B26\u3002" : null;
      const invocationProblem = structuredMeta && !structuredMeta.modelInvocable && !structuredMeta.userInvocable ? "\u81F3\u5C11\u8981\u4FDD\u7559\u4E00\u79CD\u8C03\u7528\u65B9\u5F0F\u3002" : null;
      const validationProblem = descriptionProblem || whenProblem || invocationProblem;
      const canSave = dirty && !busy && !s.loading && !validationProblem;
      const rootName = s.root ? s.root.split(/[\\/]/).filter(Boolean).pop() || s.root : null;
      const activeLabel = s.main ? s.file : s.file;
      const fileCount = s.files.filter((item) => item.type === "file").length;
      const modeSwitch = s.main && s.metadata ? h(
        "div",
        { className: "skh-mode-switch", role: "tablist", "aria-label": "\u7F16\u8F91\u6A21\u5F0F" },
        h(
          "button",
          { type: "button", role: "tab", "aria-selected": s.mode === "structured", className: "skh-mode-btn" + (s.mode === "structured" ? " is-active" : ""), "data-skh-action": "mode-structured", disabled: busy || s.loading || s.mode !== "structured" && dirty, title: s.mode !== "structured" && dirty ? "\u5148\u4FDD\u5B58\u6216\u653E\u5F03\u5F53\u524D\u4FEE\u6539\u518D\u5207\u6362\u6A21\u5F0F" : "\u6309\u5B57\u6BB5\u7ED3\u6784\u5316\u7F16\u8F91", onClick: () => props.onModeChange("structured") },
          h(Icon, { name: "sliders", size: 13 }),
          "\u7ED3\u6784\u5316"
        ),
        h(
          "button",
          { type: "button", role: "tab", "aria-selected": s.mode === "raw", className: "skh-mode-btn" + (s.mode === "raw" ? " is-active" : ""), "data-skh-action": "mode-raw", disabled: busy || s.loading || s.mode !== "raw" && dirty, title: s.mode !== "raw" && dirty ? "\u5148\u4FDD\u5B58\u6216\u653E\u5F03\u5F53\u524D\u4FEE\u6539\u518D\u5207\u6362\u6A21\u5F0F" : "\u76F4\u63A5\u7F16\u8F91\u6574\u4E2A Markdown \u539F\u6587", onClick: () => props.onModeChange("raw") },
          h(Icon, { name: "pencil", size: 13 }),
          "\u539F\u6587"
        )
      ) : null;
      const head = h(
        "div",
        { className: "skh-editor-head" },
        h(
          "button",
          { type: "button", className: "skh-btn skh-editor-back", disabled: busy || s.loading, title: "\u8FD4\u56DE\u6280\u80FD\u5217\u8868", "data-skh-action": "back", onClick: props.onBack },
          h(Icon, { name: "back", size: 15 }),
          "\u8FD4\u56DE\u6280\u80FD"
        ),
        h(
          "div",
          { className: "skh-editor-title" },
          h("strong", null, `\u7F16\u8F91\u300C${s.title}\u300D`),
          h("small", { title: s.path || s.command }, s.path ? `${rootName ? rootName + "/" : ""}${s.file}` : s.command)
        ),
        modeSwitch,
        h(
          "div",
          { className: "skh-editor-actions" },
          h(
            "button",
            { type: "button", className: "skh-btn skh-btn-primary", disabled: !canSave, title: validationProblem || (dirty ? "\u4FDD\u5B58\u5230\u78C1\u76D8\uFF08Ctrl+S\uFF09" : "\u8FD8\u6CA1\u6709\u4FEE\u6539"), "aria-label": `\u4FDD\u5B58\u6280\u80FD\u300C${s.title}\u300D`, "data-skh-action": "save", onClick: props.onSave },
            h(Icon, { name: s.saving ? "clock" : "check", size: 15 }),
            s.saving ? "\u6B63\u5728\u4FDD\u5B58\u2026" : "\u4FDD\u5B58\u4FEE\u6539"
          )
        )
      );
      if (s.loading) {
        return h(
          "div",
          { className: "skh-editor", "data-skh-editor": "" },
          head,
          h("div", { className: "skh-center skh-loading" }, h("div", { className: "skh-spinner" }), h("strong", null, "\u6B63\u5728\u6253\u5F00\u6280\u80FD\u6587\u4EF6\u2026"), h("span", null, "\u8BFB\u53D6\u6280\u80FD\u5185\u5BB9\u4E0E\u6587\u4EF6\u7ED3\u6784"))
        );
      }
      if (s.loadError) {
        return h(
          "div",
          { className: "skh-editor", "data-skh-editor": "" },
          head,
          h(
            "div",
            { className: "skh-center skh-error" },
            h("span", { className: "skh-error-icon" }, h(Icon, { name: "alert", size: 26 })),
            h("strong", null, "\u6682\u65F6\u6253\u4E0D\u5F00\u8FD9\u4E2A\u6280\u80FD"),
            h("span", null, s.loadError),
            h("button", { type: "button", className: "skh-btn", "data-skh-action": "retry", onClick: props.onRetry }, h(Icon, { name: "refresh", size: 15 }), "\u91CD\u65B0\u8BFB\u53D6")
          )
        );
      }
      const alert = s.saveError ? h("div", { className: "skh-editor-alert", role: "alert" }, h(Icon, { name: "alert", size: 15 }), h("span", null, s.saveError)) : null;
      const confirming = s.confirmLeave || Boolean(s.confirmSwitchFile);
      const confirm = confirming ? h(
        "div",
        { className: "skh-editor-confirm", role: "alertdialog", "aria-label": "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539" },
        h("span", null, s.confirmSwitchFile ? `\u5F53\u524D\u6587\u4EF6\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539\uFF0C\u5207\u6362\u5230\u300C${s.confirmSwitchFile}\u300D\u540E\u4F1A\u4E22\u5931\u3002` : "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539\uFF0C\u653E\u5F03\u540E\u4F1A\u6062\u590D\u4E3A\u78C1\u76D8\u4E0A\u7684\u5185\u5BB9\u3002"),
        h(
          "span",
          { className: "skh-editor-confirm-actions" },
          h("button", { type: "button", className: "skh-btn", "data-skh-action": "continue", onClick: props.onContinue }, "\u7EE7\u7EED\u7F16\u8F91"),
          h("button", { type: "button", className: "skh-btn skh-btn-danger", "data-skh-action": "discard", onClick: props.onDiscard }, s.confirmSwitchFile ? "\u653E\u5F03\u5E76\u5207\u6362" : "\u653E\u5F03\u4FEE\u6539")
        )
      ) : null;
      const translateButton = (field, text, label) => h("button", {
        type: "button",
        className: "skh-mini-btn",
        "data-skh-action": "translate-" + field,
        disabled: busy || !text.trim(),
        title: `\u628A${label}\u53D1\u9001\u5230\u7FFB\u8BD1\u670D\u52A1\u5E76\u66FF\u6362\u4E3A\u7B80\u4F53\u4E2D\u6587\uFF08\u4E0D\u4F1A\u81EA\u52A8\u4FDD\u5B58\uFF09`,
        onClick: () => props.onTranslate(field)
      }, h(Icon, { name: s.translating === field ? "clock" : "languages", size: 13 }), s.translating === field ? "\u6B63\u5728\u7FFB\u8BD1\u2026" : "\u8BD1\u6210\u7B80\u4F53\u4E2D\u6587");
      const renderTree = (nodes, depth) => nodes.map((node) => {
        const paddingLeft = `${8 + depth * 13}px`;
        if (node.directory) {
          return h(
            "div",
            { key: "d:" + node.path, className: "skh-tree-group" },
            h("div", { className: "skh-tree-row is-dir", style: { paddingLeft } }, h(Icon, { name: "folder", size: 13 }), h("span", { className: "skh-tree-label", title: node.path }, node.name)),
            renderTree(node.children, depth + 1)
          );
        }
        const entry = node.file;
        const active = entry.path === s.file;
        return h("button", {
          key: "f:" + entry.path,
          type: "button",
          className: "skh-tree-row is-file" + (active ? " is-active" : "") + (entry.main ? " is-main" : ""),
          style: { paddingLeft },
          disabled: busy || !entry.editable || active,
          title: entry.editable ? entry.path : entry.reason || entry.path,
          "data-skh-file": entry.path,
          "data-skh-action": "file",
          onClick: () => props.onSelectFile(entry.path)
        }, h(Icon, { name: editorFileIcon(entry.path), size: 13 }), h("span", { className: "skh-tree-label" }, node.name), entry.main ? h("em", { className: "skh-tree-badge" }, "\u4E3B") : null, entry.editable ? null : h("span", { className: "skh-tree-lock" }, "\u53EA\u8BFB"));
      });
      const tree = h(
        "aside",
        { className: "skh-editor-files", "data-skh-file-tree": "" },
        h("div", { className: "skh-editor-files-head" }, h(Icon, { name: "folder", size: 14 }), h("strong", null, "\u6280\u80FD\u6587\u4EF6"), h("span", null, `${fileCount} \u4E2A\u6587\u4EF6`)),
        h("div", { className: "skh-editor-tree" }, renderTree(buildEditorTree(s.files), 0)),
        s.filesTruncated ? h("div", { className: "skh-editor-files-note" }, "\u6587\u4EF6\u8F83\u591A\uFF0C\u53EA\u663E\u793A\u524D 500 \u9879\u3002") : null,
        h("div", { className: "skh-editor-files-note" }, "\u4FDD\u5B58\u4E0E\u7FFB\u8BD1\u53EA\u4F5C\u7528\u4E8E\u5F53\u524D\u6253\u5F00\u7684\u6587\u4EF6\u3002")
      );
      let work;
      const saveOnKey = (event) => {
        if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === "s") {
          event.preventDefault();
          if (canSave) props.onSave();
        }
      };
      if (structuredMeta) {
        const bodyLines = structuredMeta.body ? structuredMeta.body.split(/\r?\n/).length : 0;
        const fieldAlert = validationProblem && dirty ? h("div", { className: "skh-field-warn", role: "status" }, h(Icon, { name: "alert", size: 13 }), h("span", null, validationProblem)) : null;
        work = h(
          "div",
          { className: "skh-editor-work", "data-skh-editor-mode": "structured" },
          alert,
          confirm,
          fieldAlert,
          h(
            "div",
            { className: "skh-form" },
            h(
              "section",
              { className: "skh-field", "data-skh-field": "description" },
              h("div", { className: "skh-field-head" }, h("label", { className: "skh-field-label" }, "\u6280\u80FD\u63CF\u8FF0"), h("span", { className: "skh-form-meta" }, `${descriptionLength} / 1024`), translateButton("description", structuredMeta.description, "\u6280\u80FD\u63CF\u8FF0")),
              h("textarea", { className: "skh-input skh-desc-input", rows: 4, value: structuredMeta.description, spellCheck: false, disabled: busy, "aria-label": "\u6280\u80FD\u63CF\u8FF0", "data-skh-meta-input": "description", onChange: (event) => props.onMetaChange({ description: String(event.target.value) }), onKeyDown: saveOnKey }),
              h("small", { className: "skh-field-hint" }, "\u8FD9\u662F\u4EE3\u7406\u542F\u52A8\u65F6\u552F\u4E00\u5E38\u9A7B\u52A0\u8F7D\u7684\u8BF4\u660E\uFF1A\u7528\u7B2C\u4E09\u4EBA\u79F0\u5199\u6E05\u300C\u505A\u4EC0\u4E48 + \u4EC0\u4E48\u65F6\u5019\u7528\u300D\uFF0C\u5E76\u5E26\u4E0A\u7528\u6237\u4F1A\u8BF4\u7684\u5173\u952E\u8BCD\u3002")
            ),
            h(
              "section",
              { className: "skh-field", "data-skh-field": "whenToUse" },
              h("div", { className: "skh-field-head" }, h("label", { className: "skh-field-label" }, "\u8865\u5145\u9002\u7528\u65F6\u673A\uFF08\u53EF\u9009\uFF09"), h("span", { className: "skh-form-meta" }, `${whenLength} / 1024`), translateButton("whenToUse", structuredMeta.whenToUse, "\u8865\u5145\u9002\u7528\u65F6\u673A")),
              h("textarea", { className: "skh-input", rows: 2, value: structuredMeta.whenToUse, spellCheck: false, disabled: busy, placeholder: "\u4F8B\u5982\uFF1A\u7528\u6237\u8BF4\u2026\u2026\u3001\u9700\u8981\u2026\u2026\u65F6\u4F7F\u7528\uFF1B\u4E0D\u9002\u7528\u4E8E\u2026\u2026", "aria-label": "\u8865\u5145\u9002\u7528\u65F6\u673A", "data-skh-meta-input": "whenToUse", onChange: (event) => props.onMetaChange({ whenToUse: String(event.target.value) }), onKeyDown: saveOnKey }),
              h("small", { className: "skh-field-hint" }, "\u5199\u5165 DSH \u652F\u6301\u7684 whenToUse \u5C5E\u6027\uFF1B\u5982\u679C\u63CF\u8FF0\u91CC\u5DF2\u7ECF\u5199\u6E05\u89E6\u53D1\u6761\u4EF6\uFF0C\u53EF\u4EE5\u7559\u7A7A\u3002")
            ),
            h(
              "section",
              { className: "skh-field", "data-skh-field": "invocation" },
              h("div", { className: "skh-field-head" }, h("span", { className: "skh-field-label" }, "\u8C03\u7528\u65B9\u5F0F"), h("span", { className: "skh-form-meta" }, "\u81F3\u5C11\u4FDD\u7559\u4E00\u79CD")),
              h(
                "div",
                { className: "skh-invoke-grid" },
                h(
                  "label",
                  { className: "skh-toggle-card" + (structuredMeta.modelInvocable ? " is-on" : "") },
                  h("input", { type: "checkbox", checked: structuredMeta.modelInvocable, disabled: busy, "data-skh-meta-toggle": "modelInvocable", onChange: (event) => props.onMetaChange({ modelInvocable: Boolean(event.target.checked) }) }),
                  h("span", { className: "skh-toggle-text" }, h("strong", null, "Agent \u4E3B\u52A8\u8C03\u7528"), h("small", null, "\u63CF\u8FF0\u5339\u914D\u65F6\uFF0C\u4EE3\u7406\u53EF\u4EE5\u81EA\u5DF1\u52A0\u8F7D\u8FD9\u4E2A\u6280\u80FD\u3002\u5173\u95ED\u4F1A\u5199\u5165 disable-model-invocation: true\uFF0C\u53EA\u80FD\u7531\u7528\u6237\u624B\u52A8\u89E6\u53D1\u3002"))
                ),
                h(
                  "label",
                  { className: "skh-toggle-card" + (structuredMeta.userInvocable ? " is-on" : "") },
                  h("input", { type: "checkbox", checked: structuredMeta.userInvocable, disabled: busy, "data-skh-meta-toggle": "userInvocable", onChange: (event) => props.onMetaChange({ userInvocable: Boolean(event.target.checked) }) }),
                  h("span", { className: "skh-toggle-text" }, h("strong", null, "\u7528\u6237\u4E3B\u52A8\u8C03\u7528"), h("small", null, "\u53EF\u4EE5\u5728\u8F93\u5165\u6846\u7528 /\u547D\u4EE4 \u6216\u4ECE\u6280\u80FD\u4E2D\u5FC3\u8C03\u7528\u3002\u5173\u95ED\u4F1A\u5199\u5165 user-invocable: false\uFF0C\u53EA\u7559\u7ED9\u4EE3\u7406\u81EA\u52A8\u4F7F\u7528\u3002"))
                )
              ),
              h("small", { className: "skh-field-hint" }, "\u4E24\u4E2A\u90FD\u5F00\uFF1A\u53CC\u65B9\u90FD\u53EF\u7528\u3002\u53EA\u5173 Agent\uFF1A\u7EAF\u624B\u52A8\u547D\u4EE4\u3002\u53EA\u5173\u7528\u6237\uFF1A\u4EC5\u4EE3\u7406\u81EA\u52A8\u4F7F\u7528\u3002\u4FDD\u5B58\u540E\u7ACB\u5373\u5F71\u54CD DSH \u6280\u80FD\u76EE\u5F55\u3002")
            ),
            h(
              "section",
              { className: "skh-field skh-field-body", "data-skh-field": "body" },
              h("div", { className: "skh-field-head" }, h("label", { className: "skh-field-label" }, "\u6307\u4EE4\u6B63\u6587"), h("span", { className: "skh-form-meta" }, `${bodyLines} \u884C \xB7 ${structuredMeta.body.length} \u5B57\u7B26`), translateButton("body", structuredMeta.body, "\u6307\u4EE4\u6B63\u6587")),
              h("textarea", { className: "skh-input skh-body-input", value: structuredMeta.body, spellCheck: false, disabled: busy, "aria-label": "\u6307\u4EE4\u6B63\u6587", "data-skh-meta-input": "body", onChange: (event) => props.onMetaChange({ body: String(event.target.value) }), onKeyDown: saveOnKey }),
              h("small", { className: "skh-field-hint" }, "\u6B63\u6587\u53EA\u5728\u6280\u80FD\u6FC0\u6D3B\u540E\u52A0\u8F7D\u3002\u7EC6\u8282\u653E references/\uFF0C\u6A21\u677F\u653E assets/\uFF0C\u786E\u5B9A\u6027\u811A\u672C\u653E scripts/\uFF1B\u4E3B\u6587\u4EF6\u5EFA\u8BAE\u63A7\u5236\u5728 500 \u884C\u4EE5\u5185\u3002")
            ),
            s.otherFields.length ? h(
              "details",
              { className: "skh-other-fields" },
              h("summary", null, `\u5176\u4ED6\u5C5E\u6027\uFF08${s.otherFields.length}\uFF09\xB7 \u539F\u6837\u4FDD\u7559\uFF0C\u5207\u5230\u539F\u6587\u53EF\u7F16\u8F91`),
              s.otherFields.map((field) => h("div", { key: field.key, className: "skh-other-row" }, h("code", null, field.key), h("span", null, field.preview)))
            ) : null
          ),
          h(
            "div",
            { className: "skh-editor-status" },
            h("span", { className: dirty ? "is-dirty" : "" }, s.saving ? "\u6B63\u5728\u5199\u5165\u6587\u4EF6\u2026" : s.translating ? "\u6B63\u5728\u7FFB\u8BD1\u2026" : validationProblem ? validationProblem : dirty ? "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539 \xB7 Ctrl+S \u4FDD\u5B58" : "\u4E0E\u78C1\u76D8\u5185\u5BB9\u4E00\u81F4"),
            h("span", null, `\u6B63\u6587 ${structuredMeta.body.length} \u5B57\u7B26`)
          )
        );
      } else {
        const canTranslateFile = !s.main && editorProseFile(s.file);
        const rawToolbar = h(
          "div",
          { className: "skh-raw-toolbar" },
          h("span", { className: "skh-raw-file" }, h(Icon, { name: editorFileIcon(s.file), size: 13 }), s.file, s.main ? h("em", { className: "skh-tree-badge" }, "\u4E3B") : null),
          canTranslateFile ? translateButton("content", s.content, "\u5F53\u524D\u6587\u4EF6") : null
        );
        work = h(
          "div",
          { className: "skh-editor-work", "data-skh-editor-mode": "raw" },
          alert,
          confirm,
          h("div", { className: "skh-editor-hint" }, s.main ? "\u539F\u6587\u6A21\u5F0F\u76F4\u63A5\u7F16\u8F91\u6574\u4E2A Markdown \u6587\u4EF6\uFF1A\u9876\u90E8\u4E24\u9053 --- \u4E4B\u95F4\u662F YAML \u5C5E\u6027\uFF08name \u4E0E description \u5FC5\u586B\uFF0Cname \u4E0D\u80FD\u4FEE\u6539\uFF09\uFF0C\u4E0B\u9762\u662F\u6B63\u6587\u3002\u5207\u56DE\u7ED3\u6784\u5316\u6A21\u5F0F\u53EF\u6309\u5B57\u6BB5\u4FEE\u6539\u5E76\u4F7F\u7528\u7FFB\u8BD1\u3002" : `\u6B63\u5728\u67E5\u770B ${s.file} \u539F\u6587\u3002\u4FDD\u5B58\u4F1A\u76F4\u63A5\u5199\u56DE\u8FD9\u4E2A\u6587\u4EF6${canTranslateFile ? "\uFF1B\u53EF\u4EE5\u5148\u628A\u5185\u5BB9\u8BD1\u6210\u7B80\u4F53\u4E2D\u6587\u518D\u68C0\u67E5\u4FDD\u5B58" : "\uFF1B\u4EE3\u7801\u4E0E\u914D\u7F6E\u6587\u4EF6\u4E0D\u63D0\u4F9B\u6574\u6587\u4EF6\u7FFB\u8BD1"}\u3002`),
          rawToolbar,
          h("textarea", {
            className: "skh-editor-text",
            value: s.content,
            spellCheck: false,
            disabled: busy,
            autoFocus: true,
            "aria-label": s.main ? `\u7F16\u8F91\u300C${s.title}\u300D\u7684 SKILL.md \u539F\u6587` : `\u7F16\u8F91\u300C${s.title}\u300D\u7684 ${s.file} \u539F\u6587`,
            "data-skh-editor-input": "",
            onChange: (event) => props.onChangeContent(String(event.target.value)),
            onKeyDown: (event) => {
              if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === "s") {
                event.preventDefault();
                if (canSave) props.onSave();
              }
            }
          }),
          h(
            "div",
            { className: "skh-editor-status" },
            h("span", { className: dirty ? "is-dirty" : "" }, s.saving ? "\u6B63\u5728\u5199\u5165\u6587\u4EF6\u2026" : s.translating ? "\u6B63\u5728\u7FFB\u8BD1\u5F53\u524D\u6587\u4EF6\u2026" : dirty ? "\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539 \xB7 Ctrl+S \u4FDD\u5B58" : "\u4E0E\u78C1\u76D8\u5185\u5BB9\u4E00\u81F4"),
            h("span", null, `${s.content.length} \u4E2A\u5B57\u7B26`)
          )
        );
      }
      return h("div", { className: "skh-editor", "data-skh-editor": "" }, head, h("div", { className: "skh-editor-main" }, tree, work));
    }
    function SkillCard(props) {
      const { skill, category, categories, tone, busy } = props;
      const internal = skill.userInvocable === false;
      const disabled = internal || skill.hidden;
      const kindTag = KIND_TAGS[skill.kind] || KIND_TAGS.installed;
      const example = String(skill.example || "").trim();
      const recommendation = props.recommendation || null;
      const cardLabel = `${skill.title}\uFF0C${skill.command}\uFF0C${skill.summary}` + (example ? `\u3002\u63D0\u793A\u8BCD\u4F8B\u5B50\uFF1A${example}` : "") + (recommendation ? `\u3002Agent \u63A8\u8350\u7B2C ${recommendation.rank} \u4F4D\uFF1A${recommendation.reason}` : "");
      return h(
        "div",
        {
          className: "skh-card" + (disabled ? " is-disabled" : "") + (skill.hidden ? " is-removed" : "") + (busy ? " is-busy" : ""),
          style: { "--skh-cat": tone.color, "--skh-cat-soft": tone.soft },
          role: "group",
          "aria-label": skill.title,
          "data-skill": skill.name
        },
        h(
          "button",
          {
            type: "button",
            className: "skh-card-main",
            disabled,
            title: skill.hidden ? "\u5DF2\u5378\u8F7D\uFF0C\u53EF\u5728\u4E0B\u65B9\u6062\u590D" : internal ? "\u8FD9\u4E2A\u6280\u80FD\u4EC5\u4F9B\u4EE3\u7406\u5185\u90E8\u8C03\u7528" : `\u70B9\u51FB\u63D2\u5165 ${skill.command}`,
            "aria-label": cardLabel,
            onClick: props.onPick
          },
          h("span", { className: "skh-card-icon" }, h(Icon, { name: category.icon || "box", size: 19 })),
          h(
            "span",
            { className: "skh-card-body" },
            h(
              "span",
              { className: "skh-card-top" },
              h("strong", { className: "skh-card-title" }, skill.title),
              h("code", { className: "skh-card-cmd" }, skill.command),
              h("span", { className: "skh-tag", style: { "--skh-tag-color": kindTag.color, "--skh-tag-soft": kindTag.soft } }, kindTag.label),
              skill.usageCount > 0 ? h("span", { className: "skh-usage" }, h(Icon, { name: "clock", size: 11 }), `\u7528\u8FC7 ${skill.usageCount} \u6B21`) : null
            ),
            h("span", { className: "skh-card-summary", title: skill.summary }, skill.summary),
            recommendation ? h(
              "span",
              { className: "skh-card-rec" },
              h(Icon, { name: "sparkles", size: 12 }),
              h("strong", null, `\u63A8\u8350 #${recommendation.rank}`),
              h("span", { className: "skh-card-rec-reason" }, recommendation.reason || "\u5F53\u524D\u9700\u6C42\u6700\u76F8\u5173\u7684\u6280\u80FD\u4E4B\u4E00")
            ) : null,
            example ? h(
              "span",
              { className: "skh-card-example" },
              h("span", { className: "skh-example-label" }, "\u63D0\u793A\u8BCD\u4F8B\u5B50"),
              h("span", { className: "skh-example-text" }, `\u201C${example}\u201D`)
            ) : null
          ),
          skill.hidden ? null : h("span", { className: "skh-card-action" }, disabled ? "\u4EC5\u5185\u90E8" : h(React.Fragment, null, h("span", null, "\u63D2\u5165"), h(Icon, { name: "corner", size: 14 })))
        ),
        h(
          "div",
          { className: "skh-card-manage", role: "group", "aria-label": `\u7BA1\u7406\u300C${skill.title}\u300D` },
          skill.hidden ? h(
            React.Fragment,
            null,
            h("span", { className: "skh-removed-note" }, h(Icon, { name: "off", size: 14 }), "\u5DF2\u5378\u8F7D \xB7 \u6280\u80FD\u548C\u6587\u4EF6\u4ECD\u5728"),
            h(
              "button",
              { type: "button", className: "skh-card-tool is-restore", disabled: busy, "aria-label": `\u6062\u590D\u300C${skill.title}\u300D`, "data-skh-action": "restore", onClick: props.onRestore },
              h(Icon, { name: "undo", size: 14 }),
              "\u6062\u590D\u663E\u793A"
            )
          ) : h(
            React.Fragment,
            null,
            h(
              "label",
              { className: "skh-inline-field", title: `\u8C03\u6574\u300C${skill.title}\u300D\u7684\u5206\u7C7B` },
              h("span", null, "\u5206\u7C7B"),
              h("select", {
                className: "skh-cat-select",
                value: skill.categoryId,
                disabled: busy,
                "aria-label": `\u8C03\u6574\u300C${skill.title}\u300D\u7684\u5206\u7C7B`,
                "data-skh-action": "category",
                onChange: (event) => props.onCategory(String(event.target.value))
              }, categories.map((item) => h("option", { key: item.id, value: item.id }, item.name)))
            ),
            h("button", {
              type: "button",
              className: "skh-card-tool is-edit",
              disabled: busy || !skill.editable,
              title: skill.editable ? `\u7F16\u8F91\u300C${skill.title}\u300D\u7684 SKILL.md \u6587\u4EF6` : skill.editBlockedReason || "\u8FD9\u4E2A\u6280\u80FD\u4E0D\u80FD\u5728\u6280\u80FD\u4E2D\u5FC3\u7F16\u8F91\u3002",
              "aria-label": `\u7F16\u8F91\u300C${skill.title}\u300D`,
              "data-skh-action": "edit",
              onClick: props.onEdit
            }, h(Icon, { name: "pencil", size: 13 }), "\u7F16\u8F91"),
            h(
              "button",
              { type: "button", className: "skh-card-tool", disabled: busy || !props.canMoveUp, title: props.canMoveUp ? `\u4E0A\u79FB\u300C${skill.title}\u300D` : "\u5DF2\u7ECF\u662F\u5F53\u524D\u5206\u7C7B\u7684\u7B2C\u4E00\u9879", "aria-label": `\u4E0A\u79FB\u300C${skill.title}\u300D`, "data-skh-action": "up", onClick: () => props.onMove(-1) },
              h(Icon, { name: "up", size: 14 }),
              "\u4E0A\u79FB"
            ),
            h(
              "button",
              { type: "button", className: "skh-card-tool", disabled: busy || !props.canMoveDown, title: props.canMoveDown ? `\u4E0B\u79FB\u300C${skill.title}\u300D` : "\u5DF2\u7ECF\u662F\u5F53\u524D\u5206\u7C7B\u7684\u6700\u540E\u4E00\u9879", "aria-label": `\u4E0B\u79FB\u300C${skill.title}\u300D`, "data-skh-action": "down", onClick: () => props.onMove(1) },
              h(Icon, { name: "down", size: 14 }),
              "\u4E0B\u79FB"
            ),
            h(
              "button",
              { type: "button", className: "skh-card-tool is-danger", disabled: busy, title: "\u4ECE\u6280\u80FD\u4E2D\u5FC3\u5378\u8F7D\uFF0C\u4E0D\u4F1A\u5220\u9664\u6280\u80FD\u6587\u4EF6", "aria-label": `\u5378\u8F7D\u300C${skill.title}\u300D`, "data-skh-action": "remove", onClick: props.onRemove },
              h(Icon, { name: "trash", size: 13 }),
              "\u5378\u8F7D"
            )
          )
        )
      );
    }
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
/* \u6D4F\u89C8\u9762\u677F */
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
  .skh-tagbar-label::after{content:"\u6807\u7B7E";font-size:11.5px}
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
    function apply(ctx) {
      ctx.effect(() => {
        if (typeof document === "undefined") return void 0;
        const previous = document.getElementById("dsh-skill-hub-style");
        if (previous) previous.remove();
        const style = document.createElement("style");
        style.id = "dsh-skill-hub-style";
        style.setAttribute("data-dsh-skill-hub", "style");
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => {
          style.remove();
        };
      }, "dsh-skill-hub: styles");
      const slotRegistry = (typeof ctx.get === "function" ? ctx.get("slots") : void 0) || ctx.slots;
      ctx.effect(() => slotRegistry.inject("conversation.input.left", () => slotRegistry.register({
        name: "conversation.input.left",
        id: "dsh-skill-hub-entry",
        order: 9,
        label: () => "\u6280\u80FD\u4E2D\u5FC3"
      }, EntryButton)), "dsh-skill-hub: entry");
      ctx.effect(() => slotRegistry.inject("conversation.input.overlay", () => slotRegistry.register({
        name: "conversation.input.overlay",
        id: "dsh-skill-hub-picker",
        order: 4,
        label: () => "\u6280\u80FD\u4E2D\u5FC3\u6D4F\u89C8\u9762\u677F"
      }, PickerPortal)), "dsh-skill-hub: picker");
    }
    module.exports = { inject, apply };
    return module.exports;
  }
});
