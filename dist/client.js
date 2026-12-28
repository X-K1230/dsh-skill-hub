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
      lastLoadedAt: 0
    };
    const listeners = /* @__PURE__ */ new Set();
    let toastTimer;
    let loadSeq = 0;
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
      emit();
    }
    function closePicker() {
      if (!G.picker) return;
      G.picker = false;
      emit();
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
            if (G.picker) closePicker();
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
      builtin: { id: "builtin", label: "DSH \u81EA\u5E26", color: "#2563c9", soft: "rgba(37,99,201,.1)" },
      installed: { id: "installed", label: "\u5DF2\u88C5\u6269\u5C55", color: "#0f8a72", soft: "rgba(15,138,114,.1)" }
    };
    const KIND_TAG_ORDER = ["poteto", "builtin", "installed"];
    function isKindTag(value) {
      return value === "poteto" || value === "builtin" || value === "installed";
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
      const source = showingRemoved ? hiddenSkills : visible;
      const scoped = source.filter((skill) => {
        if (activeId !== "all" && skill.categoryId !== activeId) return false;
        if (!needle) return true;
        return [skill.title, skill.name, skill.summary, skill.example].some((text) => String(text || "").toLowerCase().includes(needle));
      });
      const tags = KIND_TAG_ORDER.map((id) => ({
        ...KIND_TAGS[id],
        count: scoped.filter((skill) => skill.kind === id).length,
        total: visible.filter((skill) => skill.kind === id).length
      })).filter((tag) => tag.total > 0);
      const matches = activeTag === "all" ? scoped : scoped.filter((skill) => skill.kind === activeTag);
      const activeTagInfo = activeTag === "all" ? null : KIND_TAGS[activeTag];
      const filterNotes = [];
      if (needle) filterNotes.push(`\u5173\u952E\u8BCD\u300C${String(state.query).trim()}\u300D`);
      if (activeTagInfo) filterNotes.push(`\u6807\u7B7E\u300C${activeTagInfo.label}\u300D`);
      const groups = categories.map((category) => ({
        category,
        items: matches.filter((skill) => skill.categoryId === category.id)
      })).filter((group) => group.items.length > 0 && (activeId === "all" || group.category.id === activeId));
      const activeCategory = activeId === "all" ? null : categories.find((c) => c.id === activeId) ?? null;
      const activeTone = activeCategory ? toneFor(catalog, activeCategory.id) : { color: "#4F6EF7", soft: "rgba(79,110,247,.12)" };
      return { categories, visible, hiddenSkills, hiddenCount: hiddenSkills.length, showingRemoved, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible: visible.length };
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
          if (event.key === "Escape") {
            event.preventDefault();
            closePicker();
          }
        };
        const onDown = (event) => {
          const target = event.target;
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
      const { categories, visible, hiddenSkills, hiddenCount, showingRemoved, needle, activeId, activeTag, scoped, tags, matches, activeTagInfo, filterNotes, groups, activeCategory, activeTone, totalVisible } = browseModel(catalog, g);
      const pageSize = showingRemoved ? hiddenCount : totalVisible;
      const hasFilter = Boolean(needle) || activeId !== "all" || activeTag !== "all";
      const resetFilters = () => {
        G.query = "";
        G.activeCat = "all";
        G.activeTag = "all";
        emit();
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
        h("button", { type: "button", className: "skh-iconbtn skh-picker-close", "aria-label": "\u5173\u95ED\u6280\u80FD\u4E2D\u5FC3", onClick: closePicker }, h(Icon, { name: "x", size: 17 }))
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
        tagbar = h(
          "div",
          { className: "skh-tagbar", role: "group", "aria-label": "\u6309\u6807\u7B7E\u7B5B\u9009\u6280\u80FD" },
          h("span", { className: "skh-tagbar-label" }, "\u6807\u7B7E\u7B5B\u9009"),
          h("div", { className: "skh-tagfilters" }, tagButtons)
        );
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
        if (!matches.length) {
          content = h(
            "div",
            { className: "skh-center skh-empty" },
            h("span", { className: "skh-empty-art" }, h(Icon, { name: showingRemoved ? "undo" : "search", size: 28 })),
            h("strong", null, showingRemoved ? "\u8FD9\u91CC\u6CA1\u6709\u5DF2\u5378\u8F7D\u7684\u6280\u80FD" : filterNotes.length ? "\u6CA1\u6709\u540C\u65F6\u7B26\u5408\u8FD9\u4E9B\u6761\u4EF6\u7684\u6280\u80FD" : activeId !== "all" ? "\u8FD9\u4E2A\u573A\u666F\u6682\u65F6\u8FD8\u6CA1\u6709\u53EF\u89C1\u6280\u80FD" : "\u6CA1\u6709\u627E\u5230\u5339\u914D\u7684\u6280\u80FD"),
            h("span", null, showingRemoved ? "\u6362\u4E2A\u5173\u952E\u8BCD\u6216\u5206\u7C7B\u770B\u770B\uFF1B\u6062\u590D\u540E\u4F1A\u56DE\u5230\u5BF9\u5E94\u7684\u573A\u666F\u91CC\u3002" : "\u53EF\u4EE5\u6362\u4E2A\u5173\u952E\u8BCD\u3001\u6807\u7B7E\u6216\u573A\u666F\uFF0C\u6216\u5230\u201C\u5DF2\u5378\u8F7D\u201D\u91CC\u6062\u590D\u6280\u80FD\u3002"),
            hasFilter ? h("button", { type: "button", className: "skh-btn", onClick: resetFilters }, h(Icon, { name: "refresh", size: 15 }), "\u6E05\u7A7A\u7B5B\u9009") : null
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
                return h(SkillCard, {
                  key: skill.name,
                  skill,
                  category: group.category,
                  categories: catalog.categories,
                  tone: skillTone,
                  busy,
                  canMoveUp: index > 0,
                  canMoveDown: index < group.items.length - 1,
                  onPick: () => chooseSkill(skill),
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
      }, header, tagbar, catalog ? body : h("div", { className: "skh-p-onlybody" }, body), h(Toast, null));
      return h(Portal, null, panel);
    }
    function SkillCard(props) {
      const { skill, category, categories, tone, busy } = props;
      const internal = skill.userInvocable === false;
      const disabled = internal || skill.hidden;
      const kindTag = KIND_TAGS[skill.kind] || KIND_TAGS.installed;
      const example = String(skill.example || "").trim();
      const cardLabel = `${skill.title}\uFF0C${skill.command}\uFF0C${skill.summary}` + (example ? `\u3002\u63D0\u793A\u8BCD\u4F8B\u5B50\uFF1A${example}` : "");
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
  .skh-main-head{align-items:flex-start;gap:8px;padding:12px 14px 8px}
  .skh-main-titlewrap small{white-space:normal}
  .skh-main-actions{flex-direction:column;align-items:flex-end;gap:4px}
  .skh-p-scroll{padding:2px 10px 16px 12px}
  .skh-card-manage{gap:3px;padding:6px 7px 6px 10px}
  .skh-card-tool{padding:0 6px}
  .skh-inline-field>span{display:none}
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
