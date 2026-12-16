import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { DEFAULT_CATEGORIES, SEED_META } from "./seed.js";

export const name = "dsh-skill-hub";
export const inject = ["webServer", "skills"];

const BASE = "/_dsh/dsh-skill-hub";
const STORE_VERSION = 1;
const FIELDS = new Set(["title", "summary", "scenario", "categoryId", "hidden"]);
const TEXT_LIMITS = { title: 80, summary: 600, scenario: 500 };
const CATEGORY_ICONS = new Set(["compass", "code", "shield", "message", "layers", "palette", "play", "file", "sparkles", "plug", "box", "book", "star", "terminal", "heart"]);
const FALLBACK_CATEGORY = "other";

class HubError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function storageFile() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), ".dsh");
  return path.join(home, "storages", "dsh-skill-hub.json");
}

function freshState() {
  return {
    version: STORE_VERSION,
    categories: DEFAULT_CATEGORIES.map(c => ({ ...c })),
    overrides: {},
    usage: {},
  };
}

function normalizeState(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new HubError(500, "技能中心存储格式无效");
  const categories = Array.isArray(value.categories)
    ? value.categories.filter(c => c && typeof c.id === "string" && typeof c.name === "string").map(c => ({
      id: c.id,
      name: c.name,
      description: typeof c.description === "string" ? c.description : "",
      icon: typeof c.icon === "string" ? c.icon : "layers",
    }))
    : freshState().categories;
  if (!categories.some(c => c.id === FALLBACK_CATEGORY)) {
    const fallback = DEFAULT_CATEGORIES.find(c => c.id === FALLBACK_CATEGORY);
    categories.push({ ...fallback });
  }
  return {
    version: STORE_VERSION,
    categories,
    overrides: value.overrides && typeof value.overrides === "object" && !Array.isArray(value.overrides) ? value.overrides : {},
    usage: value.usage && typeof value.usage === "object" && !Array.isArray(value.usage) ? value.usage : {},
  };
}

function isLoopback(req) {
  try {
    const raw = req.headers?.host;
    const hostValue = Array.isArray(raw) ? raw[0] : raw;
    if (!hostValue) return false;
    const hostname = new URL(`http://${hostValue}`).hostname.toLowerCase();
    if (!["localhost", "127.0.0.1", "[::1]"].includes(hostname)) return false;
    const siteRaw = req.headers?.["sec-fetch-site"];
    const site = Array.isArray(siteRaw) ? siteRaw[0] : siteRaw;
    if (site === "cross-site") return false;
    const originRaw = req.headers?.origin;
    const origin = Array.isArray(originRaw) ? originRaw[0] : originRaw;
    if (origin === undefined) return true;
    return new URL(origin).host.toLowerCase() === String(hostValue).trim().toLowerCase();
  } catch {
    return false;
  }
}

function send(res, status, payload) {
  res.statusCode = status;
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(payload));
}

function ok(res, value) {
  send(res, 200, { ok: true, value });
}

async function readBody(req, maxBytes = 64 * 1024) {
  let body = "";
  let bytes = 0;
  for await (const chunk of req) {
    bytes += Buffer.byteLength(chunk);
    if (bytes > maxBytes) throw new HubError(413, "请求内容过大");
    body += String(chunk);
  }
  if (!body) return {};
  try {
    const parsed = JSON.parse(body);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not object");
    return parsed;
  } catch {
    throw new HubError(400, "请求内容不是有效的 JSON 对象");
  }
}

function requiredText(value, label, max) {
  if (typeof value !== "string") throw new HubError(400, `${label}必须是文本`);
  const result = value.trim();
  if (!result) throw new HubError(400, `${label}不能为空`);
  if (result.length > max) throw new HubError(400, `${label}不能超过 ${max} 个字符`);
  return result;
}

function optionalText(value, label, max) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") throw new HubError(400, `${label}必须是文本`);
  const result = value.trim();
  if (result.length > max) throw new HubError(400, `${label}不能超过 ${max} 个字符`);
  return result;
}

function createStore() {
  let loaded;
  let state;
  let queue = Promise.resolve();

  async function ensure() {
    if (!loaded) {
      loaded = (async () => {
        const file = storageFile();
        try {
          const text = await fs.readFile(file, "utf8");
          state = normalizeState(JSON.parse(text));
        } catch (err) {
          if (err && err.code === "ENOENT") state = freshState();
          else if (err instanceof SyntaxError) throw new HubError(500, "技能中心存储文件不是有效 JSON，已保留原文件");
          else throw err;
        }
      })();
    }
    try {
      await loaded;
    } catch (err) {
      loaded = undefined;
      throw err;
    }
    return state;
  }

  async function save() {
    const file = storageFile();
    await fs.mkdir(path.dirname(file), { recursive: true });
    const temp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(temp, `${JSON.stringify(state, null, 2)}\n`, "utf8");
    await fs.rename(temp, file);
  }

  async function read() {
    await queue;
    return ensure();
  }

  function mutate(change) {
    const task = queue.then(async () => {
      const current = await ensure();
      const result = await change(current);
      await save();
      return result;
    });
    queue = task.catch(() => {});
    return task;
  }

  return { read, mutate };
}

function effectiveCategory(id, state) {
  if (typeof id === "string" && state.categories.some(c => c.id === id)) return id;
  return FALLBACK_CATEGORY;
}

function makeCatalog(state, live) {
  const categoryIds = new Set(state.categories.map(c => c.id));
  const skills = [];
  for (const raw of live) {
    if (!raw || typeof raw.name !== "string" || !raw.name.trim()) continue;
    const name = raw.name.trim();
    const seed = SEED_META[name];
    const override = state.overrides[name] && typeof state.overrides[name] === "object" ? state.overrides[name] : {};
    const title = typeof override.title === "string" && override.title ? override.title : (seed?.title || name);
    const originalSummary = typeof raw.description === "string" ? raw.description.trim() : "";
    const rawWhen = typeof raw.whenToUse === "string" ? raw.whenToUse.trim() : "";
    const seedCategory = seed && categoryIds.has(seed.categoryId) ? seed.categoryId : FALLBACK_CATEGORY;
    const categoryId = typeof override.categoryId === "string" && categoryIds.has(override.categoryId) ? override.categoryId : seedCategory;
    const usage = state.usage[name] && typeof state.usage[name] === "object" ? state.usage[name] : {};
    const invocation = raw.invocation && typeof raw.invocation === "object" ? raw.invocation : {};
    skills.push({
      name,
      title,
      command: `/${name}`,
      summary: typeof override.summary === "string" && override.summary ? override.summary : (seed?.summary || originalSummary || "暂无说明，可在管理页补充。"),
      scenario: typeof override.scenario === "string" && override.scenario ? override.scenario : (seed?.scenario || rawWhen || "当任务需要这项能力时调用。"),
      categoryId,
      hidden: override.hidden === true,
      kind: name.startsWith("td-") ? "poteto" : seed ? "builtin" : "installed",
      source: typeof raw.source === "string" ? raw.source : (raw.provider && typeof raw.provider === "string" ? raw.provider : ""),
      originalSummary,
      userInvocable: invocation.userInvocable !== false,
      modelInvocable: invocation.modelInvocable !== false,
      usageCount: Number.isFinite(usage.count) ? usage.count : 0,
      lastUsedAt: typeof usage.lastUsedAt === "string" ? usage.lastUsedAt : null,
      customized: Object.keys(override).some(key => FIELDS.has(key)),
      defaults: {
        title: seed?.title || name,
        summary: seed?.summary || originalSummary || "暂无说明，可在管理页补充。",
        scenario: seed?.scenario || rawWhen || "当任务需要这项能力时调用。",
        categoryId: seedCategory,
        hidden: false,
      },
      hasSeed: Boolean(seed),
    });
  }
  const order = new Map(state.categories.map((c, index) => [c.id, index]));
  skills.sort((a, b) => ((order.get(a.categoryId) ?? 999) - (order.get(b.categoryId) ?? 999)) || a.title.localeCompare(b.title, "zh-CN") || a.name.localeCompare(b.name));
  const categories = state.categories.map(c => ({
    ...c,
    builtin: DEFAULT_CATEGORIES.some(d => d.id === c.id),
    count: skills.filter(s => s.categoryId === c.id).length,
    visibleCount: skills.filter(s => s.categoryId === c.id && !s.hidden).length,
  }));
  return {
    categories,
    skills,
    stats: {
      total: skills.length,
      visible: skills.filter(s => !s.hidden).length,
      categories: categories.filter(c => c.count > 0).length,
      customized: skills.filter(s => s.customized).length,
      inserted: Object.values(state.usage).reduce((sum, item) => sum + (Number.isFinite(item?.count) ? item.count : 0), 0),
    },
  };
}

function validatePatch(patch) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) throw new HubError(400, "缺少要修改的字段");
  const clean = {};
  for (const [key, value] of Object.entries(patch)) {
    if (!FIELDS.has(key)) throw new HubError(400, `不支持修改字段 ${key}`);
    if (key === "hidden") {
      if (typeof value !== "boolean") throw new HubError(400, "显示状态必须是布尔值");
      clean.hidden = value;
      continue;
    }
    if (key === "categoryId") {
      if (typeof value !== "string") throw new HubError(400, "分类编号必须是文本");
      clean.categoryId = value.trim();
      continue;
    }
    const limit = TEXT_LIMITS[key];
    const label = { title: "显示名称", summary: "用途说明", scenario: "最佳场景与提示词例子" }[key];
    const text = optionalText(value, label, limit);
    if (text !== undefined) clean[key] = text;
  }
  return clean;
}

async function handle(req, res, ctx, store) {
  if (!isLoopback(req)) {
    send(res, 403, { ok: false, error: { code: "forbidden", message: "仅允许本机页面访问" } });
    return;
  }
  const url = new URL(req.url || "/", "http://localhost");
  const sub = url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) || "/" : "";
  const method = req.method || "GET";
  const fail = (status, message) => send(res, status, { ok: false, error: { code: status === 400 ? "bad_request" : status === 404 ? "not_found" : "skill_hub_error", message } });

  try {
    if (method === "GET" && sub === "/catalog") {
      const state = await store.read();
      const options = {};
      const cwd = url.searchParams.get("cwd");
      if (cwd && cwd.length <= 1024) options.cwd = cwd;
      const live = await ctx.skills.list(options);
      ok(res, { ...makeCatalog(state, Array.isArray(live) ? live : []), store: { file: storageFile(), version: STORE_VERSION } });
      return;
    }
    if (method !== "POST") {
      if (["/catalog", "/skill/update", "/usage/bump", "/category/upsert", "/category/delete", "/category/reorder", "/skill/reset"].includes(sub)) {
        fail(405, "请使用正确的请求方法");
        return;
      }
      fail(404, "未知的技能中心接口");
      return;
    }
    const body = await readBody(req);
    if (sub === "/skill/update") {
      if (typeof body.name !== "string" || !body.name.trim() || body.name.length > 200) throw new HubError(400, "缺少有效的技能名称");
      const skillName = body.name.trim();
      const patch = validatePatch(body.patch);
      const result = await store.mutate(state => {
        const current = state.overrides[skillName] && typeof state.overrides[skillName] === "object" ? { ...state.overrides[skillName] } : {};
        for (const [key, value] of Object.entries(patch)) {
          if (key === "hidden") {
            if (value) current.hidden = true;
            else delete current.hidden;
            continue;
          }
          if (key === "categoryId" && !state.categories.some(c => c.id === value)) throw new HubError(400, "选择的分类已不存在，请刷新后重试");
          if (value === "") delete current[key];
          else current[key] = value;
        }
        if (Object.keys(current).length) state.overrides[skillName] = current;
        else delete state.overrides[skillName];
        return { saved: true };
      });
      ok(res, result);
      return;
    }
    if (sub === "/skill/reset") {
      if (typeof body.name !== "string" || !body.name.trim()) throw new HubError(400, "缺少有效的技能名称");
      await store.mutate(state => { delete state.overrides[body.name.trim()]; });
      ok(res, { reset: true });
      return;
    }
    if (sub === "/usage/bump") {
      if (typeof body.name !== "string" || !body.name.trim() || body.name.length > 200) throw new HubError(400, "缺少有效的技能名称");
      const skillName = body.name.trim();
      const result = await store.mutate(state => {
        const previous = state.usage[skillName] && typeof state.usage[skillName] === "object" ? state.usage[skillName] : {};
        const next = { count: (Number.isFinite(previous.count) ? previous.count : 0) + 1, lastUsedAt: new Date().toISOString() };
        state.usage[skillName] = next;
        return next;
      });
      ok(res, result);
      return;
    }
    if (sub === "/category/upsert") {
      const category = body.category && typeof body.category === "object" ? body.category : body;
      const result = await store.mutate(state => {
        if (typeof category.id === "string" && category.id) {
          const existing = state.categories.find(c => c.id === category.id);
          if (!existing) throw new HubError(404, "要修改的分类不存在，请刷新后重试");
          const nextName = category.name === undefined ? existing.name : requiredText(category.name, "分类名称", 30);
          if (state.categories.some(c => c.id !== existing.id && c.name === nextName)) throw new HubError(400, "已有同名分类");
          const nextDesc = category.description === undefined ? existing.description : optionalText(category.description, "分类说明", 160);
          existing.name = nextName;
          existing.description = nextDesc || "";
          if (category.icon !== undefined) {
            if (!CATEGORY_ICONS.has(category.icon)) throw new HubError(400, "不支持的分类图标");
            existing.icon = category.icon;
          }
          return existing;
        }
        const nextName = requiredText(category.name, "分类名称", 30);
        if (state.categories.some(c => c.name === nextName)) throw new HubError(400, "已有同名分类");
        const description = optionalText(category.description, "分类说明", 160) || "";
        const icon = category.icon === undefined ? "layers" : category.icon;
        if (!CATEGORY_ICONS.has(icon)) throw new HubError(400, "不支持的分类图标");
        const created = { id: `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`, name: nextName, description, icon };
        const otherAt = state.categories.findIndex(c => c.id === FALLBACK_CATEGORY);
        if (otherAt === -1) state.categories.push(created);
        else state.categories.splice(otherAt, 0, created);
        return created;
      });
      ok(res, result);
      return;
    }
    if (sub === "/category/reorder") {
      if (!Array.isArray(body.ids)) throw new HubError(400, "缺少分类顺序");
      const result = await store.mutate(state => {
        const known = new Map(state.categories.map(c => [c.id, c]));
        const ids = body.ids.filter(id => typeof id === "string" && known.has(id));
        if (ids.length !== known.size || new Set(ids).size !== known.size) throw new HubError(400, "分类列表已变化，请刷新后重试");
        state.categories = ids.map(id => known.get(id));
        return { ordered: state.categories.length };
      });
      ok(res, result);
      return;
    }
    if (sub === "/category/delete") {
      if (typeof body.id !== "string" || !body.id) throw new HubError(400, "缺少分类编号");
      if (body.id === FALLBACK_CATEGORY) throw new HubError(400, "“其他技能”是兜底分类，不能删除");
      const result = await store.mutate(state => {
        const index = state.categories.findIndex(c => c.id === body.id);
        if (index === -1) throw new HubError(404, "要删除的分类不存在");
        state.categories.splice(index, 1);
        for (const override of Object.values(state.overrides)) {
          if (override && override.categoryId === body.id) override.categoryId = FALLBACK_CATEGORY;
        }
        return { deleted: body.id };
      });
      ok(res, result);
      return;
    }
    fail(404, "未知的技能中心接口");
  } catch (err) {
    const status = err instanceof HubError ? err.status : 500;
    fail(status, err instanceof HubError ? err.message : "技能中心内部错误，请稍后重试");
  }
}

export function apply(ctx) {
  const store = createStore();
  ctx.effect(() => ctx.webServer.register({
    kind: "prefix",
    path: BASE,
    handler: (req, res) => handle(req, res, ctx, store),
  }), "dsh-skill-hub: routes");
}
