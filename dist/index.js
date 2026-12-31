import { createHash, randomBytes, randomUUID } from "node:crypto";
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
const POST_ROUTES = ["/skill/update", "/skill/reorder", "/usage/bump", "/skill/read", "/skill/save", "/skill/translate", "/skill/pick"];
const MAX_SKILL_BYTES = 256 * 1024;
const MAX_REQUEST_BYTES = 2 * 1024 * 1024;
const MAX_TREE_ENTRIES = 500;
const MAX_TREE_DEPTH = 8;
const MAX_TRANSLATE_CHARS = 50_000;
const TRANSLATE_CHUNK_CHARS = 1_800;
const MAX_PICK_PROMPT_CHARS = 24_000;
const PICK_TIMEOUT_MS = 45_000;
const PICK_MAX_TOKENS = 800;
const BINARY_FILE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".bmp", ".pdf", ".zip", ".gz", ".tgz", ".tar", ".7z", ".rar", ".mp3", ".mp4", ".mov", ".avi", ".mkv", ".wav", ".ogg", ".woff", ".woff2", ".ttf", ".otf", ".eot", ".exe", ".dll", ".so", ".dylib", ".class", ".jar", ".wasm", ".pyc", ".sqlite", ".db"]);
const EDITABLE_SOURCES = new Set(["project-dsh", "project-agents", "custom", "user-dsh", "user-agents"]);
// 只有 DSH 官方包随包提供的技能才归为「DSH 自带」；第三方插件包与用户目录里的技能都按实际来源归入「已装扩展」。
const OFFICIAL_SKILL_PROVIDERS = new Set(["dsh-badge", "dsh-cua", "dsh-office", "dsh-official-plugins", "dsh-personalized-pages", "dsh-windows-acl"]);
const ERROR_CODES = { 400: "bad_request", 403: "forbidden", 404: "not_found", 405: "method_not_allowed", 409: "conflict", 413: "too_large", 415: "unsupported_file", 502: "translation_failed", 503: "service_unavailable" };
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
async function readBody(req, maxBytes = MAX_REQUEST_BYTES) {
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
function editability(raw, name) {
    const rawPath = typeof raw.path === "string" ? raw.path : "";
    const source = typeof raw.source === "string" ? raw.source : "";
    const provider = typeof raw.provider === "string" ? raw.provider : "";
    if (source === "bundled")
        return { editable: false, reason: "内置技能随 DSH 安装包提供，不能在技能中心编辑。" };
    if (!rawPath || !path.isAbsolute(rawPath) || provider === "runtime")
        return { editable: false, reason: "这个技能没有独立的本地文件，不能在技能中心编辑。" };
    if (!EDITABLE_SOURCES.has(source))
        return { editable: false, reason: "这个技能来自其他来源，只能在它自己的管理工具中修改。" };
    if (/\.asar(?:[\\/]|$)/i.test(rawPath))
        return { editable: false, reason: "内置技能随 DSH 安装包提供，不能在技能中心编辑。" };
    const base = path.basename(rawPath);
    if (base !== "SKILL.md" && base !== `${name}.md`)
        return { editable: false, reason: "这个技能的文件布局不受支持，不能在技能中心编辑。" };
    return { editable: true, reason: null };
}
function skillKind(raw, name, seed) {
    const source = typeof raw.source === "string" ? raw.source : "";
    const provider = typeof raw.provider === "string" ? raw.provider : "";
    if (EDITABLE_SOURCES.has(source)) {
        if (seed?.origin === "poteto" || name.startsWith("td-"))
            return "poteto";
        if (seed?.origin === "matt")
            return "matt";
        return "installed";
    }
    if ((source === "bundled" || source === "runtime") && OFFICIAL_SKILL_PROVIDERS.has(provider))
        return "builtin";
    return "installed";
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
        const access = editability(raw, name);
        skills.push({
            name,
            title: seed?.title || name,
            command: `/${name}`,
            kind: skillKind(raw, name, seed),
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
            editable: access.editable,
            editBlockedReason: access.reason,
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
function errnoOf(err) {
    return isRecord(err) && typeof err.code === "string" ? err.code : "";
}
function hashContent(data) {
    return createHash("sha256").update(data).digest("hex");
}
function lookupOptions(value) {
    if (value === undefined || value === null || value === "")
        return {};
    if (typeof value !== "string" || value.length > 1024)
        throw new HubError(400, "工作目录参数无效");
    return { cwd: value };
}
async function findSkillRaw(ctx, options, name) {
    const live = await ctx.skills.list(options);
    const list = Array.isArray(live) ? live : [];
    const found = list.find((item) => isRecord(item) && typeof item.name === "string" && item.name.trim() === name);
    if (!found)
        throw new HubError(404, "这个技能已不在当前目录中，请刷新后重试");
    return found;
}
async function readSkillBytes(filePath) {
    let info;
    try {
        info = await fs.stat(filePath);
    }
    catch (err) {
        const code = errnoOf(err);
        if (code === "ENOENT" || code === "ENOTDIR")
            throw new HubError(404, "技能文件已不在磁盘上，请刷新后重试");
        if (code === "EACCES" || code === "EPERM")
            throw new HubError(403, "没有权限读取这个技能文件，请检查文件权限。");
        throw err;
    }
    if (!info.isFile())
        throw new HubError(400, "技能路径不是普通文件，无法编辑。");
    if (info.size > MAX_SKILL_BYTES)
        throw new HubError(413, "技能文件超过 256 KB，无法在技能中心编辑。");
    let bytes;
    try {
        bytes = await fs.readFile(filePath);
    }
    catch (err) {
        const code = errnoOf(err);
        if (code === "ENOENT" || code === "ENOTDIR")
            throw new HubError(404, "技能文件已不在磁盘上，请刷新后重试");
        if (code === "EACCES" || code === "EPERM")
            throw new HubError(403, "没有权限读取这个技能文件，请检查文件权限。");
        throw err;
    }
    if (bytes.length > MAX_SKILL_BYTES)
        throw new HubError(413, "技能文件超过 256 KB，无法在技能中心编辑。");
    return { bytes, mode: info.mode };
}
async function replaceSkillFile(filePath, data, mode) {
    // 临时文件不以 .md 结尾，避免被技能 watcher 当成新的平铺技能。
    const temp = path.join(path.dirname(filePath), `.${path.basename(filePath)}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`);
    try {
        await fs.writeFile(temp, data, { flag: "wx", mode });
        await fs.rename(temp, filePath);
    }
    catch (err) {
        await fs.rm(temp, { force: true }).catch(() => undefined);
        const code = errnoOf(err);
        if (code === "EACCES" || code === "EPERM" || code === "EROFS")
            throw new HubError(403, "没有权限写入这个技能文件，请检查文件是否只读或被占用。");
        throw err;
    }
}
function frontmatterBlock(content) {
    const firstEnd = content.indexOf("\n");
    if (firstEnd < 0 || content.slice(0, firstEnd).replace(/\r$/, "") !== "---")
        return null;
    let lineStart = firstEnd + 1;
    while (lineStart <= content.length) {
        const next = content.indexOf("\n", lineStart);
        const lineEnd = next < 0 ? content.length : next;
        if (content.slice(lineStart, lineEnd).replace(/\r$/, "") === "---") {
            return { yamlStart: firstEnd + 1, yamlEnd: lineStart, bodyStart: next < 0 ? content.length : next + 1, yaml: content.slice(firstEnd + 1, lineStart) };
        }
        if (next < 0)
            return null;
        lineStart = next + 1;
    }
    return null;
}
function frontmatterOf(content) {
    const block = frontmatterBlock(content);
    return block ? { yaml: block.yaml } : null;
}
function yamlEntries(yaml) {
    const entries = [];
    let current = null;
    let position = 0;
    while (position < yaml.length) {
        const newline = yaml.indexOf("\n", position);
        const lineEnd = newline < 0 ? yaml.length : newline;
        const next = newline < 0 ? yaml.length : newline + 1;
        const line = yaml.slice(position, lineEnd).replace(/\r$/, "");
        const match = /^([A-Za-z0-9_-]+)[ \t]*:[ \t]*(.*)$/.exec(line);
        if (match) {
            if (current)
                entries.push({ key: current.key, start: current.start, end: current.lastContentEnd, text: yaml.slice(current.start, current.lastContentEnd) });
            current = { key: match[1], start: position, lastContentEnd: next };
        }
        else if (current) {
            const trimmed = line.trim();
            if (trimmed !== "" && !line.startsWith("#"))
                current.lastContentEnd = next;
        }
        position = next;
    }
    if (current)
        entries.push({ key: current.key, start: current.start, end: current.lastContentEnd, text: yaml.slice(current.start, current.lastContentEnd) });
    return entries;
}
function parseYamlScalar(entry) {
    if (!entry)
        return undefined;
    const lines = entry.text.split(/\r?\n/);
    const first = lines[0] ?? "";
    const colon = first.indexOf(":");
    const raw = first.slice(colon + 1).trim();
    if (raw.startsWith('"')) {
        const source = raw + (lines.length > 1 ? "\n" + lines.slice(1).join("\n") : "");
        const match = /^"(?:[^"\\]|\\.)*"/.exec(source);
        if (!match)
            return undefined;
        try {
            return JSON.parse(match[0]);
        }
        catch {
            return match[0].slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
        }
    }
    if (raw.startsWith("'")) {
        const source = raw + (lines.length > 1 ? "\n" + lines.slice(1).join("\n") : "");
        const match = /^'(?:[^']|'')*'/.exec(source);
        if (!match)
            return undefined;
        return match[0].slice(1, -1).replace(/''/g, "'");
    }
    if (/^[|>]/.test(raw)) {
        const style = raw[0];
        const chomp = raw.includes("-") ? "strip" : raw.includes("+") ? "keep" : "clip";
        const contentLines = lines.slice(1);
        let indent;
        for (const line of contentLines) {
            if (line.trim() === "")
                continue;
            const width = /^[ \t]*/.exec(line)[0].length;
            indent = indent === undefined ? width : Math.min(indent, width);
        }
        const stripped = contentLines.map(line => indent !== undefined && line.length >= indent ? line.slice(indent) : line.trim() === "" ? "" : line);
        let end = stripped.length;
        while (end > 0 && stripped[end - 1] === "")
            end -= 1;
        const kept = stripped.slice(0, end);
        let value;
        if (style === "|")
            value = kept.join("\n");
        else {
            value = "";
            for (let index = 0; index < kept.length; index += 1) {
                const line = kept[index];
                if (index === 0)
                    value = line;
                else if (line === "")
                    value += "\n";
                else if (kept[index - 1] === "")
                    value += line;
                else
                    value += " " + line;
            }
        }
        if (chomp === "keep") {
            const trailing = stripped.length - end;
            if (trailing > 0)
                value += "\n".repeat(trailing);
        }
        else if (chomp === "clip" && kept.length > 0)
            value += "\n";
        return value;
    }
    if (lines.length > 1) {
        let folded = raw.replace(/[ \t]+#.*$/, "").trim();
        for (const line of lines.slice(1)) {
            const piece = line.trim();
            if (piece && !piece.startsWith("#"))
                folded += (folded ? " " : "") + piece;
        }
        return folded;
    }
    return raw.replace(/[ \t]+#.*$/, "").trim();
}
function parseYamlBoolean(entry) {
    const value = parseYamlScalar(entry);
    if (value === undefined)
        return undefined;
    switch (value.trim().toLowerCase()) {
        case "true":
        case "yes":
        case "on":
        case "1": return true;
        case "false":
        case "no":
        case "off":
        case "0": return false;
        default: return undefined;
    }
}
const MANAGED_FRONTMATTER_KEYS = new Set(["name", "description", "whenToUse", "disable-model-invocation", "user-invocable"]);
function parseSkillEditorMeta(content) {
    const block = frontmatterBlock(content);
    if (!block)
        return null;
    const entries = yamlEntries(block.yaml);
    const byKey = new Map(entries.map(entry => [entry.key, entry]));
    const name = parseYamlScalar(byKey.get("name")) ?? "";
    const description = parseYamlScalar(byKey.get("description")) ?? "";
    if (!name || !description)
        return null;
    const whenToUse = parseYamlScalar(byKey.get("whenToUse")) ?? "";
    const disableModelInvocation = parseYamlBoolean(byKey.get("disable-model-invocation"));
    const userInvocableRaw = parseYamlBoolean(byKey.get("user-invocable"));
    const otherFields = entries.filter(entry => !MANAGED_FRONTMATTER_KEYS.has(entry.key)).map(entry => {
        const compact = entry.text.split(/\r?\n/).map(line => line.trim()).filter(Boolean).join(" ");
        return { key: entry.key, preview: compact.length > 140 ? compact.slice(0, 137) + "..." : compact };
    });
    const body = content.slice(block.bodyStart).replace(/^(?:\r?\n)+/, "");
    return { name, description, whenToUse, modelInvocable: disableModelInvocation !== true, userInvocable: userInvocableRaw !== false, body, otherFields };
}
function validateStructuredDraft(value) {
    if (!isRecord(value))
        throw new HubError(400, "缺少结构化的技能修改");
    if (typeof value.description !== "string")
        throw new HubError(400, "技能描述必须是文本");
    const description = value.description.trim();
    if (!description)
        throw new HubError(400, "技能描述不能为空：请写清这个技能做什么、什么时候使用。");
    if ([...description].length > 1024)
        throw new HubError(400, "技能描述不能超过 1024 个字符");
    if (typeof value.whenToUse !== "string")
        throw new HubError(400, "补充适用时机的格式无效");
    const whenToUse = value.whenToUse.trim();
    if ([...whenToUse].length > 1024)
        throw new HubError(400, "补充适用时机不能超过 1024 个字符");
    if (typeof value.modelInvocable !== "boolean" || typeof value.userInvocable !== "boolean")
        throw new HubError(400, "调用方式必须是布尔值");
    if (!value.modelInvocable && !value.userInvocable)
        throw new HubError(400, "至少要保留一种调用方式：允许 Agent 主动调用，或允许用户主动调用。");
    if (typeof value.body !== "string")
        throw new HubError(400, "技能正文必须是文本");
    return { description, whenToUse, modelInvocable: value.modelInvocable, userInvocable: value.userInvocable, body: value.body };
}
function applyStructuredSkillDraft(current, input) {
    const draft = validateStructuredDraft(input);
    const block = frontmatterBlock(current);
    const old = parseSkillEditorMeta(current);
    if (!block || !old)
        throw new HubError(400, "当前 SKILL.md 没有可解析的 YAML 属性区，只能切到原文模式修改。");
    const entries = yamlEntries(block.yaml);
    const byKey = new Map(entries.map(entry => [entry.key, entry]));
    const replacements = [];
    const additions = [];
    const upsert = (key, existing, line) => {
        if (existing)
            replacements.push({ start: existing.start, end: existing.end, text: line + "\n" });
        else
            additions.push(line);
    };
    const remove = (existing) => {
        if (existing)
            replacements.push({ start: existing.start, end: existing.end, text: "" });
    };
    if (draft.description !== old.description.trim())
        upsert("description", byKey.get("description"), `description: ${JSON.stringify(draft.description)}`);
    if (draft.whenToUse !== old.whenToUse.trim()) {
        const existing = byKey.get("whenToUse");
        if (draft.whenToUse)
            upsert("whenToUse", existing, `whenToUse: ${JSON.stringify(draft.whenToUse)}`);
        else
            remove(existing);
    }
    if (draft.modelInvocable !== old.modelInvocable) {
        const existing = byKey.get("disable-model-invocation");
        if (draft.modelInvocable)
            remove(existing);
        else
            upsert("disable-model-invocation", existing, "disable-model-invocation: true");
    }
    if (draft.userInvocable !== old.userInvocable) {
        const existing = byKey.get("user-invocable");
        if (draft.userInvocable)
            remove(existing);
        else
            upsert("user-invocable", existing, "user-invocable: false");
    }
    let yaml = block.yaml;
    for (const replacement of [...replacements].sort((a, b) => b.start - a.start)) {
        yaml = yaml.slice(0, replacement.start) + replacement.text + yaml.slice(replacement.end);
    }
    if (additions.length) {
        if (yaml.length && !yaml.endsWith("\n"))
            yaml += "\n";
        yaml += additions.join("\n") + "\n";
    }
    const header = current.slice(0, block.yamlStart) + yaml;
    const bodyChanged = draft.body !== old.body;
    if (!bodyChanged)
        return header + current.slice(block.yamlEnd);
    const closing = current.slice(block.yamlEnd, block.bodyStart);
    return header + closing + (draft.body.length ? "\n" + draft.body : "");
}
function bundleRootOf(mainPath) {
    return path.basename(mainPath) === "SKILL.md" ? path.dirname(mainPath) : null;
}
function fileTextInfo(relativePath, size) {
    if (BINARY_FILE_EXTENSIONS.has(path.extname(relativePath).toLowerCase()))
        return { editable: false, reason: "二进制或媒体文件，只显示结构，不能在文本编辑器打开。" };
    if (size > MAX_SKILL_BYTES)
        return { editable: false, reason: "文件超过 256 KB，不能在编辑器中打开。" };
    return { editable: true, reason: null };
}
async function listSkillFiles(mainPath) {
    const root = bundleRootOf(mainPath);
    if (!root) {
        let size = 0;
        try {
            size = (await fs.stat(mainPath)).size;
        }
        catch { /* 文件会在读取正文时报告缺失 */ }
        const name = path.basename(mainPath);
        const info = fileTextInfo(name, size);
        return { files: [{ path: name, type: "file", size, editable: info.editable, main: true, reason: info.reason }], truncated: false };
    }
    const files = [];
    let truncated = false;
    const mainRel = path.relative(root, mainPath).split(path.sep).join("/");
    const walk = async (directory, relativeDirectory, depth) => {
        let items;
        try {
            items = await fs.readdir(directory, { withFileTypes: true });
        }
        catch {
            return;
        }
        items.sort((a, b) => a.name.localeCompare(b.name, "en"));
        for (const item of items) {
            if (files.length >= MAX_TREE_ENTRIES) {
                truncated = true;
                return;
            }
            if (item.name === ".git" || item.name === "node_modules" || item.name === ".DS_Store" || item.name === "Thumbs.db")
                continue;
            if (item.isSymbolicLink())
                continue;
            const relative = relativeDirectory ? `${relativeDirectory}/${item.name}` : item.name;
            const absolute = path.join(directory, item.name);
            if (item.isDirectory()) {
                if (depth >= MAX_TREE_DEPTH) {
                    truncated = true;
                    continue;
                }
                files.push({ path: relative, type: "directory", size: 0, editable: false, main: false, reason: null });
                await walk(absolute, relative, depth + 1);
            }
            else if (item.isFile()) {
                let size = 0;
                try {
                    size = (await fs.stat(absolute)).size;
                }
                catch {
                    continue;
                }
                const info = fileTextInfo(relative, size);
                files.push({ path: relative, type: "file", size, editable: info.editable, main: relative === mainRel, reason: info.reason });
            }
        }
    };
    await walk(root, "", 0);
    return { files, truncated };
}
function normalizeRelFile(value) {
    if (typeof value !== "string" || !value || value.length > 512 || value.includes("\0"))
        throw new HubError(400, "文件路径无效");
    const normalized = value.replace(/\\/g, "/");
    if (normalized.startsWith("/") || /^[A-Za-z]:/.test(normalized))
        throw new HubError(400, "只能访问技能目录内的相对路径");
    const parts = normalized.split("/");
    if (parts.some(part => !part || part === "." || part === ".." || part === ".git" || part === "node_modules"))
        throw new HubError(400, "文件路径不能包含 .、..、.git 或 node_modules");
    return parts.join("/");
}
async function resolveSkillFilePath(mainPath, requested) {
    const root = bundleRootOf(mainPath);
    if (!root) {
        const mainRel = path.basename(mainPath);
        if (requested === mainRel)
            return { absolute: mainPath, relative: mainRel, main: true };
        throw new HubError(400, "平铺技能只有一个技能文件，没有其他可访问的文件。");
    }
    const mainRel = path.relative(root, mainPath).split(path.sep).join("/");
    if (requested === mainRel)
        return { absolute: mainPath, relative: mainRel, main: true };
    let realRoot;
    try {
        realRoot = await fs.realpath(root);
    }
    catch {
        throw new HubError(404, "技能目录已不在磁盘上，请刷新后重试");
    }
    const candidate = path.resolve(realRoot, ...requested.split("/"));
    let real;
    try {
        real = await fs.realpath(candidate);
    }
    catch (err) {
        const code = errnoOf(err);
        if (code === "ENOENT" || code === "ENOTDIR")
            throw new HubError(404, "技能目录里找不到这个文件，请刷新文件列表后重试");
        throw err;
    }
    if (!real.startsWith(realRoot + path.sep))
        throw new HubError(400, "文件路径超出了技能目录范围");
    let info;
    try {
        info = await fs.stat(real);
    }
    catch {
        throw new HubError(404, "技能目录里找不到这个文件，请刷新文件列表后重试");
    }
    if (!info.isFile())
        throw new HubError(400, "只能打开技能目录里的普通文件");
    return { absolute: real, relative: requested, main: false };
}
function decodeEditableText(bytes) {
    if (bytes.includes(0))
        throw new HubError(415, "这个文件看起来是二进制文件，不能在文本编辑器里打开。");
    const text = bytes.toString("utf8");
    if (!Buffer.from(text, "utf8").equals(bytes))
        throw new HubError(415, "这个文件不是有效的 UTF-8 文本，不能在文本编辑器里打开。");
    return text;
}
function translationTarget(value) {
    if (value === undefined || value === null || value === "" || value === "zh-CN" || value === "zh-Hans")
        return { target: "zh-CN", bing: "zh-Hans", google: "zh-CN" };
    throw new HubError(400, "目前只支持翻译成简体中文");
}
function maskProtectedText(text) {
    let prefix = "";
    do {
        prefix = "ZXQ" + randomBytes(4).toString("hex").toUpperCase();
    } while (text.includes(prefix));
    const saved = [];
    const mask = (value) => {
        const token = `${prefix}${saved.length}QXZ`;
        saved.push(value);
        return token;
    };
    let masked = text.replace(/^---\r?\n[\s\S]*?\r?\n---(?=\r?\n|$)/, mask);
    masked = masked.replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, mask);
    masked = masked.replace(/`[^`\n]*`/g, mask);
    masked = masked.replace(/\]\(([^)\n]+)\)/g, (_match, url) => `](${mask(url)})`);
    masked = masked.replace(/https?:\/\/[^\s)>\]]+/g, mask);
    return {
        masked,
        restore(value) {
            let restored = value;
            for (let index = 0; index < saved.length; index += 1) {
                const token = `${prefix}${index}QXZ`;
                if (!restored.includes(token))
                    throw new HubError(502, "翻译服务改动了代码块、行内代码或链接等受保护内容，译文没有应用，请重试或手动翻译。");
                restored = restored.split(token).join(saved[index]);
            }
            return restored;
        },
    };
}
function translationChunks(text, maxChars) {
    if (text.length <= maxChars)
        return [text];
    const chunks = [];
    let rest = text;
    while (rest.length > maxChars) {
        let cut = rest.lastIndexOf("\n\n", maxChars);
        let separator = 2;
        if (cut < Math.floor(maxChars * 0.4)) {
            cut = rest.lastIndexOf("\n", maxChars);
            separator = 1;
        }
        if (cut < Math.floor(maxChars * 0.4)) {
            cut = rest.lastIndexOf(" ", maxChars);
            separator = 1;
        }
        if (cut <= 0) {
            cut = maxChars;
            separator = 0;
        }
        chunks.push(rest.slice(0, cut + separator));
        rest = rest.slice(cut + separator);
    }
    if (rest)
        chunks.push(rest);
    return chunks;
}
async function translateBingChunk(text, target) {
    const url = `https://edge.microsoft.com/translate/translatetext?from=&to=${encodeURIComponent(target)}&isEnterpriseClient=false`;
    const response = await fetch(url, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify([text]),
        redirect: "error", signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        throw new Error(`HTTP ${response.status}`);
    }
    const payload = await response.json();
    const first = Array.isArray(payload) ? payload[0] : null;
    if (!isRecord(first))
        throw new Error("invalid response");
    const translations = first.translations;
    const translated = Array.isArray(translations) && isRecord(translations[0]) ? translations[0].text : undefined;
    if (typeof translated !== "string")
        throw new Error("invalid response");
    return translated;
}
async function translateGoogleChunk(text, target) {
    const form = new URLSearchParams({ client: "gtx", sl: "auto", tl: target, dt: "t", q: text });
    const response = await fetch("https://translate.googleapis.com/translate_a/single", {
        method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: form.toString(),
        redirect: "error", signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        throw new Error(`HTTP ${response.status}`);
    }
    const payload = await response.json();
    const first = Array.isArray(payload) ? payload[0] : null;
    if (!Array.isArray(first))
        throw new Error("invalid response");
    return first.map(segment => Array.isArray(segment) && typeof segment[0] === "string" ? segment[0] : "").join("");
}
async function translateSkillText(text, target) {
    const protection = maskProtectedText(text);
    const chunks = translationChunks(protection.masked, TRANSLATE_CHUNK_CHARS);
    const used = new Set();
    let preferred = "bing";
    let translatedAll = "";
    for (const chunk of chunks) {
        const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(chunk);
        const leading = match[1] ?? "";
        const core = match[2] ?? "";
        const trailing = match[3] ?? "";
        if (!core || !/\p{L}/u.test(core)) {
            translatedAll += chunk;
            continue;
        }
        let translated = null;
        if (preferred === "bing") {
            try {
                translated = await translateBingChunk(core, target.bing);
                used.add("bing");
            }
            catch {
                preferred = "google";
            }
        }
        if (translated === null) {
            try {
                translated = await translateGoogleChunk(core, target.google);
                used.add("google");
            }
            catch {
                throw new HubError(502, "翻译服务暂时不可用（Bing 与 Google 都无法连接），请检查网络后重试。");
            }
        }
        translatedAll += leading + translated + trailing;
    }
    if (!used.size)
        return { text, provider: "none" };
    return { text: protection.restore(translatedAll), provider: [...used].join("+") };
}
function precheckSkillDraft(content, expectedName) {
    const frontmatter = frontmatterOf(content);
    if (!frontmatter)
        return "技能文件需要以独占一行的 --- 开头，并用另一行 --- 闭合 YAML 属性区，下面再写指令正文。";
    for (const line of frontmatter.yaml.split(/\r?\n/)) {
        const match = /^name[ \t]*:[ \t]*(.*)$/.exec(line);
        if (!match)
            continue;
        let value = match[1].trim();
        if (value.startsWith('"') || value.startsWith("'")) {
            const close = value.indexOf(value[0], 1);
            if (close > 0)
                value = value.slice(1, close);
        }
        else {
            value = value.replace(/[ \t]+#.*$/, "").trim();
        }
        if (value !== expectedName)
            return `技能名称 name 不能在这里修改，必须保持为「${expectedName}」；可以修改说明和指令正文。`;
        break;
    }
    return null;
}
function notifySkillFileChanged(ctx, filePath, revision) {
    try {
        // DSH 的文件系统技能提供方只在 watcher 事件或第一方 write/edit 的 fs/observed 上失效；补发一次，目录不用等 watcher 防抖。
        ctx.emit?.("fs/observed", { targetKey: filePath, displayPath: filePath }, { kind: "present", version: revision }, { name: "write" });
    }
    catch {
        /* watcher 仍会兜底刷新 */
    }
}
function createFileSerializer() {
    let tail = Promise.resolve();
    return (job) => {
        const task = tail.then(job);
        tail = task.then(() => undefined, () => undefined);
        return task;
    };
}
async function requestSkillPick(ctx, prompt) {
    const auxiliary = ctx.get?.("auxiliaryModel");
    const llm = ctx.get?.("llm");
    if (!auxiliary || typeof auxiliary.select !== "function" || !llm || typeof llm.prepareCall !== "function") {
        throw new HubError(503, "独立辅助模型通道不可用。请求没有发到主会话，也没有占用对话上下文。");
    }
    const signal = AbortSignal.timeout(PICK_TIMEOUT_MS);
    try {
        // 不注册设置行、不传递会话 ID：这只是一次临时选技能，不进入任何会话记录。
        const selection = await auxiliary.select({ id: "skill-hub-pick", defaultModel: "auxiliary", defaultEffort: "lowest" }, () => { }, undefined, signal);
        const call = await llm.prepareCall({ ...selection.route, maxTokens: PICK_MAX_TOKENS }, signal, selection.configure);
        const message = { id: randomUUID(), role: "user", content: [{ type: "text", text: prompt }], source: { kind: "dsh-skill-hub-pick" } };
        let text = "";
        for await (const raw of call.stream({ ...call.config, messages: [message], system: "", purpose: "skill-hub-pick", signal })) {
            const chunk = raw && typeof raw === "object" ? raw : null;
            if (!chunk)
                continue;
            if (chunk.type === "text-delta" && typeof chunk.text === "string")
                text += chunk.text;
            else if (chunk.type === "block-end" && chunk.block && chunk.block.type === "text" && typeof chunk.block.text === "string" && !text)
                text = chunk.block.text;
        }
        if (!text.trim())
            throw new Error("辅助模型返回了空内容");
        return { text: text.trim(), provider: selection.route.provider, model: selection.route.model };
    }
    catch (err) {
        if (err instanceof HubError)
            throw err;
        const message = err instanceof Error ? err.message : String(err);
        throw new HubError(502, `独立辅助模型调用失败：${message}。请求没有发到主会话，也没有占用对话上下文。`);
    }
}
async function handle(req, res, ctx, store, serializeWrite) {
    if (!isLoopback(req)) {
        send(res, 403, { ok: false, error: { code: "forbidden", message: "仅允许本机页面访问" } });
        return;
    }
    const url = new URL(req.url || "/", "http://localhost");
    const sub = url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) || "/" : "";
    const method = req.method || "GET";
    const fail = (status, message) => send(res, status, { ok: false, error: { code: ERROR_CODES[status] || "skill_hub_error", message } });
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
                const ordered = materializeOrder(state, list);
                const index = ordered.indexOf(target);
                const neighborIndex = ordered.indexOf(neighbor);
                if (index === -1 || neighborIndex === -1)
                    throw new HubError(404, "要调整的技能已不在当前目录中，请刷新后重试");
                // 位置只能来自同一份物化顺序；目录展示顺序可能因用量变化与 state.order 分叉，不能用它来下标交换。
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
        if (sub === "/skill/read") {
            const target = skillName(body.name);
            const options = lookupOptions(body.cwd);
            const raw = await findSkillRaw(ctx, options, target);
            const access = editability(raw, target);
            if (!access.editable)
                throw new HubError(403, access.reason || "这个技能不能在技能中心编辑。");
            const mainPath = raw.path;
            const tree = await listSkillFiles(mainPath);
            let resolved = { absolute: mainPath, relative: path.basename(mainPath), main: true };
            if (body.file !== undefined)
                resolved = await resolveSkillFilePath(mainPath, normalizeRelFile(body.file));
            let current;
            if (resolved.main) {
                current = await readSkillBytes(resolved.absolute);
            }
            else {
                const listed = tree.files.find(entry => entry.type === "file" && entry.path === resolved.relative);
                if (!listed)
                    throw new HubError(404, "技能目录里找不到这个文件，请刷新文件列表后重试");
                if (!listed.editable)
                    throw new HubError(415, listed.reason || "这个文件不能在文本编辑器里打开。");
                current = await readSkillBytes(resolved.absolute);
            }
            const content = decodeEditableText(current.bytes);
            const document = {
                name: target,
                title: SEED_META[target]?.title || target,
                command: `/${target}`,
                path: resolved.absolute,
                content,
                revision: hashContent(current.bytes),
                size: current.bytes.length,
                maxBytes: MAX_SKILL_BYTES,
                main: resolved.main,
                file: resolved.relative,
                root: bundleRootOf(mainPath),
                files: tree.files,
                filesTruncated: tree.truncated,
                metadata: resolved.main ? parseSkillEditorMeta(content) : null,
            };
            ok(res, document);
            return;
        }
        if (sub === "/skill/save") {
            const target = skillName(body.name);
            const options = lookupOptions(body.cwd);
            const structuredProvided = body.structured !== undefined;
            if (!structuredProvided && typeof body.content !== "string")
                throw new HubError(400, "缺少要保存的技能内容");
            if (structuredProvided && !isRecord(body.structured))
                throw new HubError(400, "结构化的技能修改格式无效");
            if (typeof body.baseRevision !== "string" || !body.baseRevision)
                throw new HubError(400, "缺少编辑时读取到的版本信息，请重新打开编辑器");
            const content = typeof body.content === "string" ? body.content : "";
            const baseRevision = body.baseRevision;
            const requestedRel = body.file === undefined || body.file === null ? null : normalizeRelFile(body.file);
            if (!structuredProvided && Buffer.byteLength(content, "utf8") > MAX_SKILL_BYTES)
                throw new HubError(413, "文件内容超过 256 KB，无法保存。");
            const result = await serializeWrite(async () => {
                const raw = await findSkillRaw(ctx, options, target);
                const access = editability(raw, target);
                if (!access.editable)
                    throw new HubError(403, access.reason || "这个技能不能在技能中心编辑。");
                const mainPath = raw.path;
                const resolved = requestedRel === null ? { absolute: mainPath, relative: path.basename(mainPath), main: true } : await resolveSkillFilePath(mainPath, requestedRel);
                if (structuredProvided && !resolved.main)
                    throw new HubError(400, "只有 SKILL.md 支持结构化属性编辑，其他文件请用原文保存。");
                if (!resolved.main) {
                    const tree = await listSkillFiles(mainPath);
                    const listed = tree.files.find(entry => entry.type === "file" && entry.path === resolved.relative);
                    if (!listed)
                        throw new HubError(404, "技能目录里找不到这个文件，请刷新文件列表后重试");
                    if (!listed.editable)
                        throw new HubError(415, listed.reason || "这个文件不能在文本编辑器里打开。");
                }
                const current = await readSkillBytes(resolved.absolute);
                if (hashContent(current.bytes) !== baseRevision)
                    throw new HubError(409, "文件已被其他程序修改，本次没有保存。请重新打开编辑器后再试。");
                if (!resolved.main) {
                    if (content.includes("\0"))
                        throw new HubError(400, "保存的文本不能包含空字符");
                    const nextBytes = Buffer.from(content, "utf8");
                    if (nextBytes.length > MAX_SKILL_BYTES)
                        throw new HubError(413, "文件内容超过 256 KB，无法保存。");
                    decodeEditableText(current.bytes);
                    await replaceSkillFile(resolved.absolute, nextBytes, current.mode);
                    return { saved: true, file: resolved.relative, revision: hashContent(nextBytes), content, metadata: null };
                }
                const currentText = decodeEditableText(current.bytes);
                const nextText = structuredProvided ? applyStructuredSkillDraft(currentText, body.structured) : content;
                if (Buffer.byteLength(nextText, "utf8") > MAX_SKILL_BYTES)
                    throw new HubError(413, "技能内容超过 256 KB，无法保存。");
                const draftError = precheckSkillDraft(nextText, target);
                if (draftError)
                    throw new HubError(400, draftError);
                const nextBytes = Buffer.from(nextText, "utf8");
                await replaceSkillFile(resolved.absolute, nextBytes, current.mode);
                let definition;
                try {
                    definition = await ctx.skills.get(target, options);
                }
                catch {
                    definition = undefined;
                }
                if (!isRecord(definition) || definition.name !== target || !isRecord(definition.invocation)) {
                    const previousRevision = hashContent(current.bytes);
                    let restored = true;
                    try {
                        await replaceSkillFile(resolved.absolute, current.bytes, current.mode);
                    }
                    catch {
                        restored = false;
                    }
                    notifySkillFileChanged(ctx, resolved.absolute, restored ? previousRevision : hashContent(nextBytes));
                    if (!restored)
                        throw new HubError(500, "保存失败，且未能自动恢复原文件；请立即检查这个技能文件。");
                    throw new HubError(400, "没有保存：技能文件不符合 DSH 的技能格式。请检查 YAML 属性区（name、description 必填，name 保持原名）与缩进，已恢复原内容。");
                }
                const revision = hashContent(nextBytes);
                notifySkillFileChanged(ctx, resolved.absolute, revision);
                const description = typeof definition.description === "string" ? definition.description.trim() : "";
                return {
                    saved: true,
                    file: resolved.relative,
                    revision,
                    content: nextText,
                    summary: description || SEED_META[target]?.summary || "暂无可用说明。",
                    userInvocable: definition.invocation.userInvocable !== false,
                    modelInvocable: definition.invocation.modelInvocable !== false,
                    metadata: parseSkillEditorMeta(nextText),
                };
            });
            ok(res, result);
            return;
        }
        if (sub === "/skill/translate") {
            if (typeof body.text !== "string")
                throw new HubError(400, "缺少要翻译的文本");
            if (body.text.length > MAX_TRANSLATE_CHARS)
                throw new HubError(413, `一次最多翻译 ${MAX_TRANSLATE_CHARS} 个字符，请分段翻译。`);
            const target = translationTarget(body.targetLanguage);
            const result = body.text.trim()
                ? { ...(await translateSkillText(body.text, target)), targetLanguage: target.target }
                : { text: body.text, provider: "none", targetLanguage: target.target };
            ok(res, result);
            return;
        }
        if (sub === "/skill/pick") {
            if (typeof body.prompt !== "string" || !body.prompt.trim())
                throw new HubError(400, "缺少选技能请求");
            if (body.prompt.length > MAX_PICK_PROMPT_CHARS)
                throw new HubError(413, `选技能提示词过长（上限 ${MAX_PICK_PROMPT_CHARS} 字符）`);
            ok(res, await requestSkillPick(ctx, body.prompt.trim()));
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
    const serializeWrite = createFileSerializer();
    ctx.effect(() => ctx.webServer.register({
        kind: "prefix",
        path: BASE,
        handler: (req, res) => handle(req, res, ctx, store, serializeWrite),
    }), "dsh-skill-hub: routes");
}
