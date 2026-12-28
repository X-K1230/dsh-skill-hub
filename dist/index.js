import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { DEFAULT_CATEGORIES, SEED_META } from "./seed.js";
export const name = "dsh-skill-hub";
export const inject = ["webServer", "skills"];
const BASE = "/_dsh/dsh-skill-hub";
const STORE_VERSION = 2;
const FALLBACK_CATEGORY = "other";
const LEGACY_OTHER_DESCRIPTION = "尚未归类的技能，可在管理页为它们指定更合适的场景。";
const POST_ROUTES = ["/skill/update", "/skill/reorder", "/usage/bump"];
function isRecord(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
class HubError extends Error {
    status;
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
        order: [],
    };
}
function normalizeState(value) {
    if (!isRecord(value))
        throw new HubError(500, "技能中心存储格式无效");
    const categories = Array.isArray(value.categories)
        ? value.categories.filter(c => isRecord(c) && typeof c.id === "string" && typeof c.name === "string").map(c => ({
            id: c.id,
            name: c.name,
            description: typeof c.description === "string" ? c.description : "",
            icon: typeof c.icon === "string" ? c.icon : "layers",
        }))
        : freshState().categories;
    for (const category of categories) {
        if (category.id === FALLBACK_CATEGORY && category.description === LEGACY_OTHER_DESCRIPTION) {
            category.description = "尚未归类的技能，可在卡片上选择更合适的分类。";
        }
    }
    if (!categories.some(c => c.id === FALLBACK_CATEGORY)) {
        const fallback = DEFAULT_CATEGORIES.find(c => c.id === FALLBACK_CATEGORY);
        if (fallback)
            categories.push({ ...fallback });
    }
    const overrides = {};
    if (isRecord(value.overrides)) {
        for (const [skillName, patch] of Object.entries(value.overrides)) {
            if (!isRecord(patch))
                continue;
            const clean = {};
            if (typeof patch.categoryId === "string" && patch.categoryId)
                clean.categoryId = patch.categoryId;
            if (patch.hidden === true)
                clean.hidden = true;
            if (Object.keys(clean).length)
                overrides[skillName] = clean;
        }
    }
    const order = Array.isArray(value.order)
        ? Array.from(new Set(value.order.filter((item) => typeof item === "string" && Boolean(item.trim())).map(item => item.trim()))).slice(0, 10000)
        : [];
    const usage = {};
    if (isRecord(value.usage)) {
        for (const [skillName, entry] of Object.entries(value.usage)) {
            if (isRecord(entry))
                usage[skillName] = entry;
        }
    }
    return { version: STORE_VERSION, categories, overrides, usage, order };
}
function isLoopback(req) {
    try {
        const raw = req.headers?.host;
        const hostValue = (Array.isArray(raw) ? raw[0] : raw)?.trim();
        if (!hostValue)
            return false;
        const hostname = new URL(`http://${hostValue}`).hostname.toLowerCase();
        if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname))
            return false;
        const siteRaw = req.headers?.["sec-fetch-site"];
        const site = Array.isArray(siteRaw) ? siteRaw[0] : siteRaw;
        if (site === "cross-site")
            return false;
        const originRaw = req.headers?.origin;
        const origin = Array.isArray(originRaw) ? originRaw[0] : originRaw;
        if (origin === undefined || origin === "null")
            return site !== "cross-site";
        // DSH 0.4 桌面端通过 dsh-app://app 自定义协议加载页面；非自定义协议则要求 Origin 与 Host 同源。
        if (origin === "dsh-app://app")
            return true;
        return new URL(origin).host.toLowerCase() === hostValue.toLowerCase();
    }
    catch {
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
        if (bytes > maxBytes)
            throw new HubError(413, "请求内容过大");
        body += String(chunk);
    }
    if (!body)
        return {};
    try {
        const parsed = JSON.parse(body);
        if (!isRecord(parsed))
            throw new Error("not object");
        return parsed;
    }
    catch {
        throw new HubError(400, "请求内容不是有效的 JSON 对象");
    }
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
                }
                catch (err) {
                    if (isRecord(err) && err.code === "ENOENT")
                        state = freshState();
                    else if (err instanceof SyntaxError)
                        throw new HubError(500, "技能中心存储文件不是有效 JSON，已保留原文件");
                    else
                        throw err;
                }
            })();
        }
        try {
            await loaded;
        }
        catch (err) {
            loaded = undefined;
            throw err;
        }
        if (!state)
            throw new HubError(500, "技能中心存储尚未就绪");
        return state;
    }
    async function save(current) {
        const file = storageFile();
        await fs.mkdir(path.dirname(file), { recursive: true });
        const temp = `${file}.${process.pid}.tmp`;
        await fs.writeFile(temp, `${JSON.stringify(current, null, 2)}\n`, "utf8");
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
            await save(current);
            return result;
        });
        queue = task.then(() => undefined, () => undefined);
        return task;
    }
    return { read, mutate };
}
function makeCatalog(state, live) {
    const categoryIds = new Set(state.categories.map(c => c.id));
    const skills = [];
    for (const candidate of live) {
        if (!isRecord(candidate) || typeof candidate.name !== "string" || !candidate.name.trim())
            continue;
        const raw = candidate;
        const name = String(raw.name).trim();
        const seed = SEED_META[name];
        const override = state.overrides[name] ?? {};
        const rawDescription = typeof raw.description === "string" ? raw.description.trim() : "";
        const seedCategory = seed && categoryIds.has(seed.categoryId) ? seed.categoryId : FALLBACK_CATEGORY;
        const categoryId = typeof override.categoryId === "string" && categoryIds.has(override.categoryId) ? override.categoryId : seedCategory;
        const usage = state.usage[name] ?? {};
        const invocation = isRecord(raw.invocation) ? raw.invocation : {};
        const count = typeof usage.count === "number" && Number.isFinite(usage.count) ? usage.count : 0;
        skills.push({
            name,
            title: seed?.title || name,
            command: `/${name}`,
            kind: name.startsWith("td-") ? "poteto" : seed ? "builtin" : "installed",
            source: typeof raw.source === "string" ? raw.source : (typeof raw.provider === "string" ? raw.provider : ""),
            summary: rawDescription || seed?.summary || "暂无可用说明。",
            example: seed?.example || "",
            categoryId,
            hidden: override.hidden === true,
            userInvocable: invocation.userInvocable !== false,
            modelInvocable: invocation.modelInvocable !== false,
            usageCount: count,
            lastUsedAt: typeof usage.lastUsedAt === "string" ? usage.lastUsedAt : null,
            customized: Object.keys(override).length > 0,
        });
    }
    const categoryRank = new Map(state.categories.map((c, index) => [c.id, index]));
    const baseOrder = (a, b) => ((categoryRank.get(a.categoryId) ?? 999) - (categoryRank.get(b.categoryId) ?? 999))
        || (b.usageCount - a.usageCount)
        || a.title.localeCompare(b.title, "zh-CN")
        || a.name.localeCompare(b.name);
    const itemRank = new Map(state.order.map((item, index) => [item, index]));
    skills.sort((a, b) => {
        const left = itemRank.get(a.name);
        const right = itemRank.get(b.name);
        if (left !== undefined && right !== undefined)
            return left - right;
        if (left !== undefined)
            return -1;
        if (right !== undefined)
            return 1;
        return baseOrder(a, b);
    });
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
            inserted: Object.values(state.usage).reduce((sum, item) => sum + (typeof item?.count === "number" && Number.isFinite(item.count) ? item.count : 0), 0),
        },
    };
}
function materializeOrder(state, live) {
    const current = makeCatalog(state, live).skills.map(skill => skill.name);
    const known = new Set(current);
    return [...current, ...state.order.filter(name => !known.has(name))];
}
function skillName(value) {
    if (typeof value !== "string" || !value.trim() || value.length > 200)
        throw new HubError(400, "缺少有效的技能名称");
    return value.trim();
}
function validatePatch(patch) {
    if (!isRecord(patch))
        throw new HubError(400, "缺少要修改的字段");
    const clean = {};
    for (const [key, value] of Object.entries(patch)) {
        if (key === "hidden") {
            if (typeof value !== "boolean")
                throw new HubError(400, "显示状态必须是布尔值");
            clean.hidden = value;
        }
        else if (key === "categoryId") {
            if (typeof value !== "string" || !value.trim() || value.trim().length > 100)
                throw new HubError(400, "缺少有效的分类编号");
            clean.categoryId = value.trim();
        }
        else {
            throw new HubError(400, `不支持修改字段 ${key}`);
        }
    }
    if (!Object.keys(clean).length)
        throw new HubError(400, "没有可保存的修改");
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
            if (cwd && cwd.length <= 1024)
                options.cwd = cwd;
            const live = await ctx.skills.list(options);
            ok(res, { ...makeCatalog(state, Array.isArray(live) ? live : []), store: { file: storageFile(), version: STORE_VERSION } });
            return;
        }
        if (method !== "POST") {
            if (sub === "/catalog" || POST_ROUTES.includes(sub)) {
                fail(405, "请使用正确的请求方法");
                return;
            }
            fail(404, "未知的技能中心接口");
            return;
        }
        if (sub === "/catalog") {
            fail(405, "请使用正确的请求方法");
            return;
        }
        const body = await readBody(req);
        if (sub === "/skill/update") {
            const target = skillName(body.name);
            const patch = validatePatch(body.patch);
            const result = await store.mutate(async (state) => {
                const live = await ctx.skills.list({});
                const list = Array.isArray(live) ? live : [];
                const catalog = makeCatalog(state, list);
                const skill = catalog.skills.find(item => item.name === target);
                if (!skill)
                    throw new HubError(404, "这个技能已不在当前目录中，请刷新后重试");
                if (patch.categoryId !== undefined && !state.categories.some(c => c.id === patch.categoryId))
                    throw new HubError(400, "选择的分类已不存在，请刷新后重试");
                let nextOrder;
                if (patch.categoryId !== undefined && patch.categoryId !== skill.categoryId) {
                    const ordered = materializeOrder(state, list).filter(item => item !== target);
                    const inTarget = new Set(catalog.skills.filter(item => item.categoryId === patch.categoryId && item.name !== target).map(item => item.name));
                    let last = -1;
                    for (let index = 0; index < ordered.length; index++)
                        if (inTarget.has(ordered[index]))
                            last = index;
                    ordered.splice(last + 1, 0, target);
                    nextOrder = ordered;
                }
                const current = { ...state.overrides[target] };
                if (patch.hidden === true)
                    current.hidden = true;
                else if (patch.hidden === false)
                    delete current.hidden;
                if (patch.categoryId !== undefined)
                    current.categoryId = patch.categoryId;
                if (Object.keys(current).length)
                    state.overrides[target] = current;
                else
                    delete state.overrides[target];
                if (nextOrder)
                    state.order = nextOrder;
                return { saved: true };
            });
            ok(res, result);
            return;
        }
        if (sub === "/skill/reorder") {
            const target = skillName(body.name);
            const neighbor = skillName(body.target);
            if (target === neighbor)
                throw new HubError(400, "不能和自己交换顺序");
            const result = await store.mutate(async (state) => {
                const live = await ctx.skills.list({});
                const list = Array.isArray(live) ? live : [];
                const names = makeCatalog(state, list).skills.map(skill => skill.name);
                const index = names.indexOf(target);
                const neighborIndex = names.indexOf(neighbor);
                if (index === -1 || neighborIndex === -1)
                    throw new HubError(404, "要调整的技能已不在当前目录中，请刷新后重试");
                const ordered = materializeOrder(state, list);
                [ordered[index], ordered[neighborIndex]] = [ordered[neighborIndex], ordered[index]];
                state.order = ordered;
                return { moved: target, with: neighbor };
            });
            ok(res, result);
            return;
        }
        if (sub === "/usage/bump") {
            const target = skillName(body.name);
            const result = await store.mutate(state => {
                const previous = state.usage[target] ?? {};
                const next = { count: (typeof previous.count === "number" && Number.isFinite(previous.count) ? previous.count : 0) + 1, lastUsedAt: new Date().toISOString() };
                state.usage[target] = next;
                return next;
            });
            ok(res, result);
            return;
        }
        fail(404, "未知的技能中心接口");
    }
    catch (err) {
        const status = err instanceof HubError ? err.status : 500;
        if (status >= 500) {
            try {
                ctx.logger?.warn(`dsh-skill-hub: ${err instanceof Error ? err.message : String(err)}`);
            }
            catch { /* 日志失败不影响响应 */ }
        }
        fail(status, err instanceof HubError ? err.message : `技能中心内部错误：${err instanceof Error ? err.message : String(err)}`);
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
