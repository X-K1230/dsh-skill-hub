import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { apply } = await import(new URL("../dist/index.js", import.meta.url).href) as typeof import("../src/index.js");
const { DEFAULT_CATEGORIES, SEED_META } = await import(new URL("../dist/seed.js", import.meta.url).href) as typeof import("../src/seed.js");

const here = path.dirname(fileURLToPath(import.meta.url));
const testHome = path.join(here, "..", ".test-dsh-home");
const storageFile = path.join(testHome, "storages", "dsh-skill-hub.json");
await fs.rm(testHome, { recursive: true, force: true });
process.env.DSH_HOME = testHome;

const SHARPEN_DESCRIPTION = "把任务磨得更清楚，再写验收标准。\n保留技能原文里的第二行。";
const skills = [
  { name: "td-sharpen", description: SHARPEN_DESCRIPTION, invocation: { userInvocable: true, modelInvocable: true }, source: "user-dsh", provider: "filesystem" },
  { name: "td-architect", description: "   ", invocation: { userInvocable: true, modelInvocable: true }, source: "user-dsh", provider: "filesystem" },
  { name: "td-why", description: "查清一个设计为什么是现在这样。", invocation: { userInvocable: true, modelInvocable: true }, source: "user-dsh", provider: "filesystem" },
  { name: "td-typescript-best-practices", description: "用类型挡住非法状态。", invocation: { userInvocable: true, modelInvocable: true }, source: "user-dsh", provider: "filesystem" },
  { name: "dsh-doc", description: "查询 DSH 文档与真实实现。", invocation: { userInvocable: true, modelInvocable: true }, source: "bundled", provider: "dsh-office" },
  { name: "custom-review-skill", description: "审查改动并找出可复现的风险。", invocation: { userInvocable: true, modelInvocable: true }, source: "user-dsh", provider: "filesystem" },
  { name: "   ", description: "忽略格式错误的条目。" },
];

async function boot() {
  let route: any;
  const requestedOptions: unknown[] = [];
  const ctx: any = {
    effect(fn: () => unknown) { return fn(); },
    webServer: { register(value: any) { route = value; return () => {}; } },
    skills: {
      async list(options: unknown) {
        requestedOptions.push(options);
        return skills;
      },
    },
  };
  apply(ctx);
  assert.equal(route.kind, "prefix");
  assert.equal(route.path, "/_dsh/dsh-skill-hub");
  async function call(method: string, suffix: string, body?: unknown, headers: Record<string, string> = {}) {
    const raw = body === undefined ? "" : JSON.stringify(body);
    const req = {
      method,
      url: `/_dsh/dsh-skill-hub${suffix}`,
      headers: { host: "127.0.0.1:2025", origin: "http://127.0.0.1:2025", ...headers },
      async *[Symbol.asyncIterator]() { if (raw) yield Buffer.from(raw); },
    };
    let status = 0;
    let text = "";
    const res: any = {
      statusCode: 0,
      writeHead(code: number) { status = code; },
      end(chunk?: unknown) { text += String(chunk ?? ""); },
    };
    await route.handler(req, res);
    return { status, payload: JSON.parse(text) };
  }
  return { call, requestedOptions };
}

function parseFixtureSkill(raw: string) {
  const text = raw.replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) return null;
  const end = text.indexOf("\n---\n", 4);
  if (end < 0) return null;
  const yaml = text.slice(4, end);
  const scalar = (key: string): string | undefined => {
    const match = new RegExp(`^${key}:[ \\t]*(.*)$`, "m").exec(yaml);
    if (!match) return undefined;
    let value = match[1]!.trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    return value;
  };
  const name = scalar("name");
  const description = scalar("description");
  if (!name || !description || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) return null;
  const bool = (key: string, fallback: boolean): boolean => {
    const value = scalar(key);
    if (value === undefined) return fallback;
    if (["false", "no", "off", "0"].includes(value.toLowerCase())) return false;
    if (["true", "yes", "on", "1"].includes(value.toLowerCase())) return true;
    return fallback;
  };
  return {
    name,
    description,
    invocation: { modelInvocable: !bool("disable-model-invocation", false), userInvocable: bool("user-invocable", true) },
    content: text.slice(end + 5).trim(),
  };
}

async function bootEditable(fixtures: Array<{ name: string; path?: string; source: string; provider: string }>, services: Record<string, unknown> = {}) {
  let route: any;
  const requestedOptions: unknown[] = [];
  const emitted: unknown[][] = [];
  type FixtureRecord = { name: string; path?: string; source: string; provider: string; description: string; invocation: { modelInvocable: boolean; userInvocable: boolean } };
  const records: FixtureRecord[] = [];
  for (const fixture of fixtures) {
    let description = "";
    let invocation = { modelInvocable: true, userInvocable: true };
    if (fixture.path) {
      const raw = await fs.readFile(fixture.path, "utf8").catch(() => null);
      const parsed = raw === null ? null : parseFixtureSkill(raw);
      if (parsed) { description = parsed.description; invocation = parsed.invocation; }
    }
    records.push({ ...fixture, description, invocation });
  }
  const ctx: any = {
    effect(fn: () => unknown) { return fn(); },
    emit(...args: unknown[]) { emitted.push(args); },
    get(name: string) { return services[name]; },
    webServer: { register(value: any) { route = value; return () => {}; } },
    skills: {
      async list(options: unknown) {
        requestedOptions.push(options);
        return records.map(record => ({
          name: record.name,
          description: record.description,
          invocation: record.invocation,
          source: record.source,
          provider: record.provider,
          ...(record.path ? { path: record.path } : {}),
        }));
      },
      async get(name: string, options: unknown) {
        requestedOptions.push(options);
        const record = records.find(item => item.name === name);
        if (!record || !record.path) return undefined;
        const raw = await fs.readFile(record.path, "utf8").catch(() => null);
        const parsed = raw === null ? null : parseFixtureSkill(raw);
        if (!parsed || parsed.name !== name) return undefined;
        record.description = parsed.description;
        record.invocation = parsed.invocation;
        return {
          name: parsed.name, description: parsed.description, invocation: parsed.invocation, content: parsed.content,
          source: record.source, provider: record.provider, path: record.path,
        };
      },
    },
  };
  apply(ctx);
  async function call(method: string, suffix: string, body?: unknown, headers: Record<string, string> = {}) {
    const raw = body === undefined ? "" : JSON.stringify(body);
    const req = {
      method,
      url: `/_dsh/dsh-skill-hub${suffix}`,
      headers: { host: "127.0.0.1:2025", origin: "http://127.0.0.1:2025", ...headers },
      async *[Symbol.asyncIterator]() { if (raw) yield Buffer.from(raw); },
    };
    let status = 0;
    let text = "";
    const res: any = {
      statusCode: 0,
      writeHead(code: number) { status = code; },
      end(chunk?: unknown) { text += String(chunk ?? ""); },
    };
    await route.handler(req, res);
    return { status, payload: JSON.parse(text) };
  }
  return { call, records, emitted, requestedOptions };
}

const namesOf = (catalog: any) => catalog.skills.map((skill: any) => skill.name);
const find = (catalog: any, name: string) => catalog.skills.find((skill: any) => skill.name === name);

try {
  const first = await boot();
  const testCwd = path.resolve(here, "..");
  let r = await first.call("GET", `/catalog?cwd=${encodeURIComponent(testCwd)}`);
  assert.equal(r.status, 200);
  assert.deepEqual(first.requestedOptions.at(-1), { cwd: testCwd });
  let catalog = r.payload.value;
  assert.equal(catalog.stats.total, 6);
  assert.equal(catalog.stats.visible, 6);
  assert.deepEqual(namesOf(catalog), ["td-sharpen", "td-architect", "td-typescript-best-practices", "td-why", "dsh-doc", "custom-review-skill"]);
  const initialNames = namesOf(catalog);

  const sharpen = find(catalog, "td-sharpen");
  assert.equal(sharpen.kind, "poteto");
  assert.equal(sharpen.categoryId, "workflow");
  assert.equal(sharpen.summary, SHARPEN_DESCRIPTION);
  assert.equal(sharpen.title, SEED_META["td-sharpen"]!.title);
  assert.ok(sharpen.example.includes("多格式导出"));
  assert.equal(sharpen.customized, false);
  assert.equal("scenario" in sharpen, false);
  const fallback = find(catalog, "td-architect");
  assert.equal(fallback.summary, SEED_META["td-architect"]!.summary);
  assert.ok(fallback.summary.length > 0);
  assert.equal(fallback.title, SEED_META["td-architect"]!.title);
  assert.equal(find(catalog, "custom-review-skill").kind, "installed");
  assert.equal(find(catalog, "custom-review-skill").summary, "审查改动并找出可复现的风险。");
  assert.equal(find(catalog, "dsh-doc").kind, "builtin");

  for (const patch of [{ title: "改标题" }, { summary: "改简介" }, { scenario: "旧场景" }, { example: "新例子" }, { hidden: true, summary: "不应部分保存" }]) {
    const before = await fs.readFile(storageFile, "utf8").catch(() => "");
    r = await first.call("POST", "/skill/update", { name: "custom-review-skill", patch });
    assert.equal(r.status, 400);
    assert.equal(r.payload.ok, false);
    assert.equal(await fs.readFile(storageFile, "utf8").catch(() => ""), before);
  }

  r = await first.call("POST", "/skill/update", { name: "custom-review-skill", patch: {} });
  assert.equal(r.status, 400);
  r = await first.call("POST", "/skill/update", { name: "custom-review-skill", patch: { hidden: "yes" } });
  assert.equal(r.status, 400);
  r = await first.call("POST", "/skill/update", { name: "custom-review-skill", patch: { categoryId: "missing-category" } });
  assert.equal(r.status, 400);
  r = await first.call("POST", "/skill/update", { name: "ghost-skill", patch: { hidden: true } });
  assert.equal(r.status, 404);

  r = await first.call("POST", "/skill/update", { name: "custom-review-skill", patch: { hidden: true } });
  assert.equal(r.status, 200);
  assert.equal(r.payload.value.saved, true);
  r = await first.call("GET", "/catalog");
  catalog = r.payload.value;
  assert.equal(find(catalog, "custom-review-skill").hidden, true);
  assert.equal(find(catalog, "custom-review-skill").summary, "审查改动并找出可复现的风险。");
  assert.equal(catalog.stats.total, 6);
  assert.equal(catalog.stats.visible, 5);
  assert.equal(catalog.stats.customized, 1);
  const runtime = await first.call("POST", "/usage/bump", { name: "custom-review-skill" });
  assert.equal(runtime.payload.value.count, 1);
  const again = await first.call("POST", "/usage/bump", { name: "custom-review-skill" });
  assert.ok(again.payload.value.lastUsedAt);
  assert.equal(find((await first.call("GET", "/catalog")).payload.value, "custom-review-skill").usageCount, 2);

  r = await first.call("POST", "/skill/reorder", { name: "td-architect", target: "td-architect" });
  assert.equal(r.status, 400);
  r = await first.call("POST", "/skill/reorder", { name: "td-architect", target: "ghost-skill" });
  assert.equal(r.status, 404);
  r = await first.call("POST", "/skill/reorder", { name: "td-architect", target: "td-sharpen" });
  assert.equal(r.status, 200);
  assert.deepEqual(r.payload.value, { moved: "td-architect", with: "td-sharpen" });
  catalog = (await first.call("GET", "/catalog")).payload.value;
  assert.deepEqual(namesOf(catalog), ["td-architect", "td-sharpen", "td-typescript-best-practices", "td-why", "dsh-doc", "custom-review-skill"]);

  r = await first.call("POST", "/skill/update", { name: "td-sharpen", patch: { categoryId: "code" } });
  assert.equal(r.status, 200);
  catalog = (await first.call("GET", "/catalog")).payload.value;
  const codeNames = catalog.skills.filter((skill: any) => skill.categoryId === "code").map((skill: any) => skill.name);
  assert.deepEqual(codeNames, ["td-typescript-best-practices", "td-sharpen"]);
  assert.equal(find(catalog, "td-sharpen").summary, SHARPEN_DESCRIPTION);
  assert.equal(find(catalog, "td-sharpen").customized, true);
  assert.equal(catalog.categories.find((category: any) => category.id === "workflow").visibleCount, 1);
  assert.equal(catalog.categories.find((category: any) => category.id === "code").visibleCount, 2);

  r = await first.call("POST", "/skill/update", { name: "td-sharpen", patch: { hidden: true } });
  assert.equal(r.status, 200);
  catalog = (await first.call("GET", "/catalog")).payload.value;
  assert.equal(find(catalog, "td-sharpen").hidden, true);
  assert.equal(find(catalog, "td-sharpen").categoryId, "code");
  assert.equal(find(catalog, "td-sharpen").summary, SHARPEN_DESCRIPTION);
  r = await first.call("POST", "/skill/update", { name: "custom-review-skill", patch: { hidden: false } });
  assert.equal(r.status, 200);
  catalog = (await first.call("GET", "/catalog")).payload.value;
  assert.equal(find(catalog, "custom-review-skill").hidden, false);
  assert.equal(find(catalog, "custom-review-skill").customized, false);
  assert.equal(find(catalog, "custom-review-skill").usageCount, 2);

  let saved = JSON.parse(await fs.readFile(storageFile, "utf8"));
  assert.equal(saved.version, 2);
  assert.deepEqual(saved.overrides, { "td-sharpen": { categoryId: "code", hidden: true } });
  assert.equal(saved.usage["custom-review-skill"].count, 2);
  assert.ok(saved.order.includes("custom-review-skill"));

  const second = await boot();
  catalog = (await second.call("GET", "/catalog")).payload.value;
  assert.deepEqual(namesOf(catalog), saved.order);
  assert.equal(find(catalog, "td-sharpen").hidden, true);
  assert.equal(find(catalog, "td-sharpen").categoryId, "code");
  assert.equal(find(catalog, "td-sharpen").summary, SHARPEN_DESCRIPTION);
  assert.equal(find(catalog, "td-sharpen").title, SEED_META["td-sharpen"]!.title);
  assert.equal(find(catalog, "custom-review-skill").usageCount, 2);

  r = await second.call("POST", "/skill/reorder", { name: "dsh-doc", target: "td-why" });
  assert.equal(r.status, 200);
  catalog = (await second.call("GET", "/catalog")).payload.value;
  const swapped = namesOf(catalog);
  assert.equal(swapped.indexOf("dsh-doc"), saved.order.indexOf("td-why"));
  assert.equal(swapped.indexOf("td-why"), saved.order.indexOf("dsh-doc"));
  assert.equal(find(catalog, "td-sharpen").hidden, true);
  assert.equal(find(catalog, "custom-review-skill").usageCount, 2);

  saved = JSON.parse(await fs.readFile(storageFile, "utf8"));
  for (const category of saved.categories) {
    if (category.id === "other") category.description = "尚未归类的技能，可在管理页为它们指定更合适的场景。";
  }
  saved.version = 1;
  saved.overrides = {
    "td-sharpen": { title: "旧标题", summary: "旧简介", scenario: "旧场景", hidden: true, categoryId: "express" },
    "td-why": { title: "废弃标题", summary: "废弃简介", scenario: "废弃场景", hidden: false },
  };
  await fs.writeFile(storageFile, `${JSON.stringify(saved, null, 2)}\n`, "utf8");
  const third = await boot();
  catalog = (await third.call("GET", "/catalog")).payload.value;
  const migrated = find(catalog, "td-sharpen");
  assert.equal(migrated.hidden, true);
  assert.equal(migrated.categoryId, "express");
  assert.equal(migrated.title, SEED_META["td-sharpen"]!.title);
  assert.equal(migrated.summary, SHARPEN_DESCRIPTION);
  assert.equal("scenario" in migrated, false);
  const cleaned = find(catalog, "td-why");
  assert.equal(cleaned.hidden, false);
  assert.equal(cleaned.title, SEED_META["td-why"]!.title);
  assert.equal(cleaned.summary, "查清一个设计为什么是现在这样。");
  assert.equal(catalog.categories.find((category: any) => category.id === "other").description, "尚未归类的技能，可在卡片上选择更合适的分类。");
  assert.deepEqual(catalog.categories.map((category: any) => category.id), DEFAULT_CATEGORIES.map(category => category.id));
  r = await third.call("POST", "/usage/bump", { name: "td-why" });
  assert.equal(r.status, 200);
  saved = JSON.parse(await fs.readFile(storageFile, "utf8"));
  assert.equal(saved.version, 2);
  assert.deepEqual(saved.overrides["td-sharpen"], { categoryId: "express", hidden: true });
  assert.equal(saved.overrides["td-why"], undefined);
  assert.equal(saved.categories.find((category: any) => category.id === "other").description, "尚未归类的技能，可在卡片上选择更合适的分类。");

  for (const [method, suffix] of [["POST", "/skill/reset"], ["POST", "/category/upsert"], ["POST", "/category/delete"], ["DELETE", "/category/workflow"], ["POST", "/category/reorder"]]) {
    r = await third.call(method, suffix, { name: "td-why", id: "workflow" });
    assert.equal(r.status, 404, `${method} ${suffix}`);
  }
  r = await third.call("POST", "/catalog", {});
  assert.equal(r.status, 405);
  r = await third.call("POST", "/skill/update", { name: "td-why" }, { origin: "http://evil.example" });
  assert.equal(r.status, 403);
  r = await third.call("GET", "/catalog", undefined, { origin: "dsh-app://app" });
  assert.equal(r.status, 200, "桌面端 dsh-app:// 自定义协议 Origin 应被放行");
  r = await third.call("POST", "/skill/update", { name: "td-why" }, { origin: "dsh-app://evil.example" });
  assert.equal(r.status, 403, "非 app 主机的 dsh-app Origin 应被拒绝");
  r = await third.call("GET", "/catalog", undefined, { host: "evil.example" });
  assert.equal(r.status, 403);
  r = await third.call("GET", "/catalog", undefined, { "sec-fetch-site": "cross-site" });
  assert.equal(r.status, 403);
  assert.equal(find((await third.call("GET", "/catalog")).payload.value, "td-why").usageCount, 1);

  // ---------- 技能文件读取、保存与保护 ----------
  const fixtureRoot = path.join(testHome, "fixture-skills");
  await fs.mkdir(path.join(fixtureRoot, "user-skill"), { recursive: true });
  await fs.mkdir(path.join(fixtureRoot, "bundled-skill"), { recursive: true });
  const userSkillPath = path.join(fixtureRoot, "user-skill", "SKILL.md");
  const userSkillRaw = ["---", "name: user-skill", "description: 原始简介", "---", "", "# 用户技能", "", "原始正文。", ""].join("\n");
  await fs.writeFile(userSkillPath, userSkillRaw, "utf8");
  await fs.mkdir(path.join(fixtureRoot, "user-skill", "references", "nested"), { recursive: true });
  await fs.mkdir(path.join(fixtureRoot, "user-skill", "scripts"), { recursive: true });
  await fs.mkdir(path.join(fixtureRoot, "user-skill", "assets"), { recursive: true });
  await fs.writeFile(path.join(fixtureRoot, "user-skill", "references", "guide.md"), "# Guide\n\nOriginal guide.\n", "utf8");
  await fs.writeFile(path.join(fixtureRoot, "user-skill", "references", "nested", "notes.txt"), "nested notes\n", "utf8");
  await fs.writeFile(path.join(fixtureRoot, "user-skill", "scripts", "demo.sh"), "#!/bin/sh\necho ok\n", "utf8");
  await fs.writeFile(path.join(fixtureRoot, "user-skill", "assets", "logo.png"), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0d, 0x0a]));
  const richSkillPath = path.join(fixtureRoot, "rich-skill", "SKILL.md");
  await fs.mkdir(path.dirname(richSkillPath), { recursive: true });
  const richSkillRaw = [
    "---", "# 顶部注释", "name: rich-skill", "description: >-", "  第一行描述。", "  第二行描述。", "license: MIT", "metadata:", "  author: tester", "  tags: [alpha, beta]", "disable-model-invocation: false", "---", "", "# Rich Skill", "", "原始正文。", "",
  ].join("\n");
  await fs.writeFile(richSkillPath, richSkillRaw, "utf8");
  const flatSkillPath = path.join(fixtureRoot, "flat-skill.md");
  const flatSkillRaw = ["---", "name: flat-skill", "description: 平铺技能", "---", "", "平铺正文。", ""].join("\n");
  await fs.writeFile(flatSkillPath, flatSkillRaw, "utf8");
  const bundledPath = path.join(fixtureRoot, "bundled-skill", "SKILL.md");
  const bundledRaw = ["---", "name: bundled-skill", "description: 内置只读技能", "---", "", "内置正文。", ""].join("\n");
  await fs.writeFile(bundledPath, bundledRaw, "utf8");
  const hugeSkillPath = path.join(fixtureRoot, "huge-skill", "SKILL.md");
  await fs.mkdir(path.dirname(hugeSkillPath), { recursive: true });
  await fs.writeFile(hugeSkillPath, ["---", "name: huge-skill", "description: 超大文件", "---", "", "x".repeat(256 * 1024)].join("\n"), "utf8");
  const editBoot = await bootEditable([
    { name: "user-skill", path: userSkillPath, source: "user-dsh", provider: "filesystem" },
    { name: "rich-skill", path: richSkillPath, source: "user-dsh", provider: "filesystem" },
    { name: "flat-skill", path: flatSkillPath, source: "project-agents", provider: "filesystem" },
    { name: "huge-skill", path: hugeSkillPath, source: "custom", provider: "filesystem" },
    { name: "bundled-skill", path: bundledPath, source: "bundled", provider: "dsh-office" },
    { name: "runtime-skill", source: "runtime", provider: "runtime" },
    { name: "foreign-skill", path: path.join(fixtureRoot, "foreign", "SKILL.md"), source: "remote", provider: "remote" },
    { name: "wrong-name-file", path: flatSkillPath, source: "user-dsh", provider: "filesystem" },
    { name: "asar-skill", path: path.join(fixtureRoot, "bundle.asar", "dsh", "SKILL.md"), source: "user-dsh", provider: "filesystem" },
    { name: "ghost-file", path: path.join(fixtureRoot, "ghost-file.md"), source: "user-dsh", provider: "filesystem" },
    { name: "bailian-cli", source: "user-dsh", provider: "archify-plugin" },
    { name: "archify", source: "bundled", provider: "archify-plugin" },
    { name: "computer-use", source: "runtime", provider: "dsh-cua" },
    { name: "tdd", source: "user-dsh", provider: "archify-plugin" },
    { name: "td-why", source: "user-dsh", provider: "archify-plugin" },
  ]);
  const fixtureCwd = fixtureRoot;
  r = await editBoot.call("GET", `/catalog?cwd=${encodeURIComponent(fixtureCwd)}`);
  assert.equal(r.status, 200);
  catalog = r.payload.value;
  assert.equal(find(catalog, "user-skill").editable, true);
  assert.equal(find(catalog, "user-skill").editBlockedReason, null);
  assert.equal(find(catalog, "flat-skill").editable, true);
  assert.equal(find(catalog, "ghost-file").editable, true);

  // 标签按真实来源判定，而不是按名字猜：本地用户目录里的百炼技能不算 DSH 自带，插件随包技能也不算 DSH 自带。
  assert.equal(find(catalog, "user-skill").kind, "installed");
  assert.equal(find(catalog, "flat-skill").kind, "installed");
  assert.equal(find(catalog, "td-why").kind, "poteto", "仍保留的 td-* 归土豆工作法");
  assert.equal(find(catalog, "tdd").kind, "matt", "Matt Pocock 技能按种子来源归组");
  assert.equal(find(catalog, "bailian-cli").kind, "installed", "用户安装的百炼技能不是 DSH 自带");
  assert.equal(find(catalog, "archify").kind, "installed", "第三方插件随包技能归已装扩展");
  assert.equal(find(catalog, "bundled-skill").kind, "builtin", "DSH 官方提供方随包技能才是自带");
  assert.equal(find(catalog, "computer-use").kind, "builtin", "DSH 官方运行时提供的技能同样是自带");
  assert.equal(find(catalog, "runtime-skill").kind, "installed", "未知来源的运行时注册按扩展处理");
  assert.equal(find(catalog, "foreign-skill").kind, "installed");

  for (const name of ["bundled-skill", "runtime-skill", "foreign-skill", "wrong-name-file", "asar-skill"]) {
    assert.equal(find(catalog, name).editable, false, name);
    assert.equal(typeof find(catalog, name).editBlockedReason, "string", name);
    assert.ok(find(catalog, name).editBlockedReason.length > 0, name);
  }

  r = await editBoot.call("POST", "/skill/read", { name: "user-skill", cwd: fixtureCwd });
  assert.equal(r.status, 200);
  let document = r.payload.value;
  assert.equal(document.name, "user-skill");
  assert.equal(document.title, "user-skill");
  assert.equal(document.command, "/user-skill");
  assert.equal(document.path, userSkillPath);
  assert.equal(document.content, userSkillRaw);
  assert.equal(document.size, Buffer.byteLength(userSkillRaw));
  assert.equal(document.maxBytes, 256 * 1024);
  assert.match(document.revision, /^[a-f0-9]{64}$/);
  assert.deepEqual(editBoot.requestedOptions.at(-1), { cwd: fixtureCwd });
  const initialRevision = document.revision;
  assert.equal(document.main, true);
  assert.equal(document.file, "SKILL.md");
  assert.equal(document.root, path.join(fixtureRoot, "user-skill"));
  assert.equal(document.filesTruncated, false);
  assert.equal(document.metadata.name, "user-skill");
  assert.equal(document.metadata.description, "原始简介");
  assert.equal(document.metadata.whenToUse, "");
  assert.equal(document.metadata.modelInvocable, true);
  assert.equal(document.metadata.userInvocable, true);
  assert.match(document.metadata.body, /^# 用户技能/);
  assert.deepEqual(document.metadata.otherFields, []);
  assert.ok(document.files.some((entry: any) => entry.path === "references" && entry.type === "directory"));
  assert.ok(document.files.some((entry: any) => entry.path === "references/guide.md" && entry.type === "file" && entry.editable && !entry.main));
  assert.ok(document.files.some((entry: any) => entry.path === "references/nested/notes.txt" && entry.editable));
  assert.ok(document.files.some((entry: any) => entry.path === "scripts/demo.sh" && entry.editable));
  const logoEntry = document.files.find((entry: any) => entry.path === "assets/logo.png");
  assert.equal(logoEntry.editable, false);
  assert.match(logoEntry.reason, /二进制/);
  assert.equal(document.files.find((entry: any) => entry.path === "SKILL.md").main, true);

  r = await editBoot.call("POST", "/skill/read", { name: "huge-skill" });
  assert.equal(r.status, 413);
  r = await editBoot.call("POST", "/skill/read", { name: "ghost-file" });
  assert.equal(r.status, 404);
  r = await editBoot.call("POST", "/skill/read", { name: "ghost-skill" });
  assert.equal(r.status, 404);
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill", cwd: 42 });
  assert.equal(r.status, 400);
  for (const name of ["bundled-skill", "runtime-skill", "foreign-skill", "wrong-name-file", "asar-skill"]) {
    r = await editBoot.call("POST", "/skill/read", { name });
    assert.equal(r.status, 403, name);
    assert.equal(r.payload.ok, false, name);
  }
  r = await editBoot.call("GET", "/skill/read");
  assert.equal(r.status, 405);

  // 请求形状与基本校验：全部失败，且不触碰磁盘
  for (const body of [
    { name: "user-skill", baseRevision: initialRevision },
    { name: "user-skill", content: 42, baseRevision: initialRevision },
    { name: "user-skill", content: userSkillRaw },
    { name: "user-skill", content: "# 没有 frontmatter", baseRevision: initialRevision },
    { name: "user-skill", content: ["---", "name: user-skill", "description: 未闭合"].join("\n"), baseRevision: initialRevision },
    { name: "user-skill", content: ["---", "name: renamed-skill", "description: 改名", "---", "", "正文"].join("\n"), baseRevision: initialRevision },
  ]) {
    r = await editBoot.call("POST", "/skill/save", body);
    assert.equal(r.status, 400, JSON.stringify(body));
    assert.equal(r.payload.ok, false);
    assert.equal(await fs.readFile(userSkillPath, "utf8"), userSkillRaw);
  }
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", content: ["---", "name: renamed-skill", "description: 改名", "---"].join("\n"), baseRevision: initialRevision });
  assert.match(r.payload.error.message, /name/);
  r = await editBoot.call("POST", "/skill/save", { name: "bundled-skill", content: bundledRaw.replace("只读", "已改"), baseRevision: "0".repeat(64) });
  assert.equal(r.status, 403);
  assert.equal(await fs.readFile(bundledPath, "utf8"), bundledRaw);
  const hugeContent = ["---", "name: user-skill", "description: 超大内容", "---", ""].join("\n") + "x".repeat(256 * 1024 + 8);
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", content: hugeContent, baseRevision: initialRevision });
  assert.equal(r.status, 413);
  assert.equal(await fs.readFile(userSkillPath, "utf8"), userSkillRaw);

  const nextRaw = ["---", "name: user-skill", "description: 新的简介", "user-invocable: false", "---", "", "# 用户技能", "", "更新后的正文。", ""].join("\n");
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", content: nextRaw, baseRevision: "0".repeat(64) });
  assert.equal(r.status, 409);
  assert.equal(r.payload.error.code, "conflict");
  assert.equal(await fs.readFile(userSkillPath, "utf8"), userSkillRaw);

  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", cwd: fixtureCwd, content: nextRaw, baseRevision: initialRevision });
  assert.equal(r.status, 200);
  const saveResult = r.payload.value;
  assert.equal(saveResult.saved, true);
  assert.equal(saveResult.content, nextRaw);
  assert.equal(saveResult.summary, "新的简介");
  assert.equal(saveResult.userInvocable, false);
  assert.equal(saveResult.modelInvocable, true);
  assert.match(saveResult.revision, /^[a-f0-9]{64}$/);
  assert.notEqual(saveResult.revision, initialRevision);
  assert.equal(await fs.readFile(userSkillPath, "utf8"), nextRaw);
  const observed = editBoot.emitted.filter(args => args[0] === "fs/observed").at(-1);
  assert.ok(observed, "保存成功后应补发 fs/observed 让目录立即失效");
  assert.equal((observed![1] as any).displayPath, userSkillPath);
  assert.equal((observed![1] as any).targetKey, userSkillPath);
  assert.equal((observed![3] as any).name, "write");
  catalog = (await editBoot.call("GET", `/catalog?cwd=${encodeURIComponent(fixtureCwd)}`)).payload.value;
  assert.equal(find(catalog, "user-skill").summary, "新的简介");
  assert.equal(find(catalog, "user-skill").userInvocable, false);
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill", cwd: fixtureCwd });
  assert.equal(r.payload.value.content, nextRaw);
  assert.equal(r.payload.value.revision, saveResult.revision);

  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", content: "# 过期版本", baseRevision: initialRevision });
  assert.equal(r.status, 409);
  assert.equal(await fs.readFile(userSkillPath, "utf8"), nextRaw);

  // DSH 判定格式无效时必须恢复原文件
  const invalidRaw = ["---", "name: user-skill", "---", "", "缺少 description。"].join("\n");
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", cwd: fixtureCwd, content: invalidRaw, baseRevision: saveResult.revision });
  assert.equal(r.status, 400);
  assert.match(r.payload.error.message, /没有保存/);
  assert.equal(await fs.readFile(userSkillPath, "utf8"), nextRaw);
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill", cwd: fixtureCwd });
  assert.equal(r.payload.value.revision, saveResult.revision);
  assert.equal(r.payload.value.content, nextRaw);
  catalog = (await editBoot.call("GET", `/catalog?cwd=${encodeURIComponent(fixtureCwd)}`)).payload.value;
  assert.equal(find(catalog, "user-skill").summary, "新的简介");

  // 平铺的 <name>.md 同样可编辑
  r = await editBoot.call("POST", "/skill/read", { name: "flat-skill", cwd: fixtureCwd });
  assert.equal(r.status, 200);
  assert.equal(r.payload.value.content, flatSkillRaw);
  const flatNext = ["---", "name: flat-skill", "description: 平铺技能已更新", "---", "", "平铺新正文。", ""].join("\n");
  r = await editBoot.call("POST", "/skill/save", { name: "flat-skill", cwd: fixtureCwd, content: flatNext, baseRevision: r.payload.value.revision });
  assert.equal(r.status, 200);
  assert.equal(await fs.readFile(flatSkillPath, "utf8"), flatNext);

  // 同一版本的并发保存只有一个成功，后到者得到 409
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill", cwd: fixtureCwd });
  const concurrentRevision = r.payload.value.revision;
  const rawA = ["---", "name: user-skill", "description: 并发 A", "---", "", "A 的正文。", ""].join("\n");
  const rawB = ["---", "name: user-skill", "description: 并发 B", "---", "", "B 的正文。", ""].join("\n");
  const [saveA, saveB] = await Promise.all([
    editBoot.call("POST", "/skill/save", { name: "user-skill", cwd: fixtureCwd, content: rawA, baseRevision: concurrentRevision }),
    editBoot.call("POST", "/skill/save", { name: "user-skill", cwd: fixtureCwd, content: rawB, baseRevision: concurrentRevision }),
  ]);
  assert.deepEqual([saveA.status, saveB.status].sort(), [200, 409]);
  const concurrentDisk = await fs.readFile(userSkillPath, "utf8");
  assert.ok(concurrentDisk === rawA || concurrentDisk === rawB);
  catalog = (await editBoot.call("GET", `/catalog?cwd=${encodeURIComponent(fixtureCwd)}`)).payload.value;
  assert.equal(find(catalog, "user-skill").summary, concurrentDisk === rawA ? "并发 A" : "并发 B");

  // ---------- 文件结构：列出技能目录、读取与保存辅助文本文件 ----------
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill", cwd: fixtureCwd, file: "references/guide.md" });
  assert.equal(r.status, 200);
  let auxiliary = r.payload.value;
  assert.equal(auxiliary.main, false);
  assert.equal(auxiliary.file, "references/guide.md");
  assert.equal(auxiliary.path, path.join(fixtureRoot, "user-skill", "references", "guide.md"));
  assert.equal(auxiliary.content, "# Guide\n\nOriginal guide.\n");
  assert.equal(auxiliary.metadata, null);
  assert.equal(auxiliary.root, path.join(fixtureRoot, "user-skill"));
  assert.ok(auxiliary.files.some((entry: any) => entry.path === "SKILL.md" && entry.main));
  for (const bad of ["../outside.md", "/etc/passwd", "C:\\Windows\\win.ini", "references/../SKILL.md", "node_modules/x.md", "references"]) {
    r = await editBoot.call("POST", "/skill/read", { name: "user-skill", file: bad });
    assert.ok([400, 404].includes(r.status), bad + " -> " + r.status);
    assert.equal(r.payload.ok, false, bad);
  }
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill", file: "assets/logo.png" });
  assert.equal(r.status, 415);
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill", file: "missing.md" });
  assert.equal(r.status, 404);
  r = await editBoot.call("POST", "/skill/read", { name: "flat-skill", file: "other.md" });
  assert.equal(r.status, 400);

  const guidePath = path.join(fixtureRoot, "user-skill", "references", "guide.md");
  const editedGuide = "# 指南\n\n更新后的参考资料。\n";
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", cwd: fixtureCwd, file: "references/guide.md", content: editedGuide, baseRevision: auxiliary.revision });
  assert.equal(r.status, 200);
  assert.equal(r.payload.value.file, "references/guide.md");
  assert.equal(r.payload.value.content, editedGuide);
  assert.equal(r.payload.value.metadata, null);
  assert.equal(await fs.readFile(guidePath, "utf8"), editedGuide);
  const guideRevision = r.payload.value.revision;
  assert.notEqual(guideRevision, auxiliary.revision);
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", file: "references/guide.md", content: "stale", baseRevision: auxiliary.revision });
  assert.equal(r.status, 409);
  assert.equal(await fs.readFile(guidePath, "utf8"), editedGuide);
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", file: "scripts/demo.sh", structured: { description: "x", whenToUse: "", modelInvocable: true, userInvocable: true, body: "x" }, baseRevision: "0".repeat(64) });
  assert.equal(r.status, 400);
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", file: "references/guide.md", content: "bad\0text", baseRevision: guideRevision });
  assert.equal(r.status, 400);
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill", file: "../../../SKILL.md" });
  assert.equal(r.status, 400);

  // ---------- 结构化读取：YAML 字段与正文分离，折叠描述正确解码，未知字段保留 ----------
  r = await editBoot.call("POST", "/skill/read", { name: "rich-skill", cwd: fixtureCwd });
  assert.equal(r.status, 200);
  let richDoc = r.payload.value;
  assert.equal(richDoc.metadata.name, "rich-skill");
  assert.equal(richDoc.metadata.description, "第一行描述。 第二行描述。");
  assert.equal(richDoc.metadata.whenToUse, "");
  assert.equal(richDoc.metadata.modelInvocable, true);
  assert.equal(richDoc.metadata.userInvocable, true);
  assert.equal(richDoc.metadata.body, "# Rich Skill\n\n原始正文。\n");
  assert.deepEqual(richDoc.metadata.otherFields.map((field: any) => field.key), ["license", "metadata"]);
  assert.match(richDoc.metadata.otherFields[0].preview, /license: MIT/);
  assert.match(richDoc.metadata.otherFields[1].preview, /author: tester/);

  const richStructured = {
    description: "新的描述：带 \"引号\" 和\n换行。",
    whenToUse: "用户说 /rich 时",
    modelInvocable: false,
    userInvocable: true,
    body: "新正文第一行。\n\n新正文第二行。\n",
  };
  r = await editBoot.call("POST", "/skill/save", { name: "rich-skill", cwd: fixtureCwd, file: "SKILL.md", structured: richStructured, baseRevision: richDoc.revision });
  assert.equal(r.status, 200);
  let richSaved = r.payload.value;
  assert.equal(richSaved.file, "SKILL.md");
  assert.equal(richSaved.metadata.description, richStructured.description);
  assert.equal(richSaved.metadata.whenToUse, richStructured.whenToUse);
  assert.equal(richSaved.metadata.modelInvocable, false);
  assert.equal(richSaved.metadata.userInvocable, true);
  assert.equal(richSaved.metadata.body, richStructured.body);
  assert.equal(richSaved.userInvocable, true);
  assert.equal(richSaved.modelInvocable, false);
  assert.deepEqual(richSaved.metadata.otherFields.map((field: any) => field.key), ["license", "metadata"]);
  let richDisk = await fs.readFile(richSkillPath, "utf8");
  assert.match(richDisk, /^---\n# 顶部注释\nname: rich-skill\n/);
  assert.ok(richDisk.includes(`description: ${JSON.stringify(richStructured.description)}\n`));
  assert.ok(richDisk.includes(`whenToUse: ${JSON.stringify(richStructured.whenToUse)}\n`));
  assert.ok(richDisk.includes("disable-model-invocation: true\n"));
  assert.ok(richDisk.includes("license: MIT\nmetadata:\n  author: tester\n  tags: [alpha, beta]\n"));
  assert.ok(richDisk.endsWith("---\n\n新正文第一行。\n\n新正文第二行。\n"));
  assert.equal((richDisk.match(/^---$/gm) || []).length, 2, "正文里的内容不能破坏 frontmatter 分隔");

  // 切回双向可用：移除 disable-model-invocation；再关闭用户调用：写入 user-invocable: false
  r = await editBoot.call("POST", "/skill/save", { name: "rich-skill", structured: { ...richStructured, modelInvocable: true, userInvocable: false }, baseRevision: richSaved.revision });
  assert.equal(r.status, 200);
  richSaved = r.payload.value;
  assert.equal(richSaved.metadata.modelInvocable, true);
  assert.equal(richSaved.metadata.userInvocable, false);
  assert.equal(richSaved.modelInvocable, true);
  assert.equal(richSaved.userInvocable, false);
  richDisk = await fs.readFile(richSkillPath, "utf8");
  assert.equal(richDisk.includes("disable-model-invocation"), false);
  assert.ok(richDisk.includes("user-invocable: false\n"));
  r = await editBoot.call("POST", "/skill/save", { name: "rich-skill", structured: { ...richStructured, modelInvocable: true, userInvocable: true, whenToUse: "", body: "回到默认调用方式。\n" }, baseRevision: richSaved.revision });
  assert.equal(r.status, 200);
  richSaved = r.payload.value;
  assert.equal(richSaved.metadata.modelInvocable, true);
  assert.equal(richSaved.metadata.userInvocable, true);
  assert.equal(richSaved.metadata.whenToUse, "");
  richDisk = await fs.readFile(richSkillPath, "utf8");
  assert.equal(richDisk.includes("disable-model-invocation"), false);
  assert.equal(richDisk.includes("user-invocable"), false);
  assert.equal(richDisk.includes("whenToUse"), false);
  assert.ok(richDisk.includes("description: \"新的描述：带 \\\"引号\\\" 和\\n换行。\"\n"));

  // 结构化保存的校验与版本冲突都不触碰磁盘
  const richBeforeInvalid = richDisk;
  for (const badDraft of [
    { ...richStructured, modelInvocable: false, userInvocable: false },
    { ...richStructured, description: "   " },
    { ...richStructured, description: "字".repeat(1025) },
    { ...richStructured, whenToUse: "字".repeat(1025) },
    { ...richStructured, description: 42 },
    { ...richStructured, body: null },
    { ...richStructured, modelInvocable: "false" },
  ]) {
    r = await editBoot.call("POST", "/skill/save", { name: "rich-skill", structured: badDraft, baseRevision: richSaved.revision });
    assert.equal(r.status, 400, JSON.stringify(badDraft).slice(0, 120));
    assert.equal(await fs.readFile(richSkillPath, "utf8"), richBeforeInvalid);
  }
  r = await editBoot.call("POST", "/skill/save", { name: "rich-skill", structured: richStructured, baseRevision: "0".repeat(64) });
  assert.equal(r.status, 409);
  assert.equal(await fs.readFile(richSkillPath, "utf8"), richBeforeInvalid);
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", structured: "not-an-object", baseRevision: richSaved.revision });
  assert.equal(r.status, 400);

  // ---------- 翻译成简体中文：显式调用、保护代码与链接、保留空白、Bing 失败回退 Google ----------
  const realFetch = globalThis.fetch;
  const translationCalls: Array<{ url: string; body: string }> = [];
  let translationMode: "bing" | "fallback" = "bing";
  globalThis.fetch = (async (url: any, init: any) => {
    const href = String(url);
    const body = String(init && init.body ? init.body : "");
    translationCalls.push({ url: href, body });
    if (href.includes("edge.microsoft.com")) {
      if (translationMode === "fallback") return { ok: false, status: 503, body: { cancel: async () => undefined } };
      const items = JSON.parse(body);
      return { ok: true, status: 200, json: async () => [{ translations: [{ text: "【译文】" + items[0] }] }] };
    }
    if (href.includes("translate.googleapis.com")) {
      return { ok: true, status: 200, json: async () => [[["【谷歌】" + body.slice(0, 20)]]] };
    }
    throw new Error("unexpected fetch " + href);
  }) as any;
  try {
    const protectedInput = "# 标题\n\n运行 `npm test` 并查看 https://example.com/docs 。\n\n```sh\necho hello\n```\n\n[文档](https://example.com/guide) 和 **重点**。\n";
    r = await editBoot.call("POST", "/skill/translate", { text: protectedInput, targetLanguage: "zh-CN" });
    assert.equal(r.status, 200);
    assert.equal(r.payload.value.provider, "bing");
    assert.equal(r.payload.value.targetLanguage, "zh-CN");
    const translated = r.payload.value.text;
    assert.ok(translated.includes("【译文】"));
    assert.ok(translated.includes("`npm test`"), "行内代码原样保留");
    assert.ok(translated.includes("https://example.com/docs"), "裸链接原样保留");
    assert.ok(translated.includes("```sh\necho hello\n```"), "围栏代码块原样保留");
    assert.ok(translated.includes("(https://example.com/guide)"), "Markdown 链接地址原样保留");
    assert.equal(translationCalls.length, 1);
    assert.equal(translationCalls[0].url.includes("edge.microsoft.com"), true);
    assert.equal(translationCalls[0].body.includes("npm test"), false, "行内代码不发送给翻译服务");
    assert.equal(translationCalls[0].body.includes("echo hello"), false, "代码块不发送给翻译服务");
    assert.equal(translationCalls[0].body.includes("example.com"), false, "链接不发送给翻译服务");

    translationCalls.length = 0;
    r = await editBoot.call("POST", "/skill/translate", { text: "  Keep whitespace.  ", targetLanguage: "zh-CN" });
    assert.equal(r.status, 200);
    const spaced = r.payload.value.text;
    assert.equal(spaced.startsWith("  "), true);
    assert.equal(spaced.endsWith("  "), true);
    assert.ok(spaced.includes("【译文】Keep whitespace."));

    translationCalls.length = 0;
    translationMode = "fallback";
    r = await editBoot.call("POST", "/skill/translate", { text: "Hello world." });
    assert.equal(r.status, 200);
    assert.equal(r.payload.value.provider, "google");
    assert.ok(r.payload.value.text.startsWith("【谷歌】"));
    assert.deepEqual(translationCalls.map(call => call.url.includes("edge.microsoft.com") ? "bing" : "google"), ["bing", "google"]);

    r = await editBoot.call("POST", "/skill/translate", { text: "   " });
    assert.equal(r.status, 200);
    assert.equal(r.payload.value.provider, "none");
    r = await editBoot.call("POST", "/skill/translate", {});
    assert.equal(r.status, 400);
    r = await editBoot.call("POST", "/skill/translate", { text: "Hello", targetLanguage: "en" });
    assert.equal(r.status, 400);
    r = await editBoot.call("POST", "/skill/translate", { text: "x".repeat(50_001) });
    assert.equal(r.status, 413);
    translationCalls.length = 0;
    r = await editBoot.call("POST", "/skill/translate", { text: "Hello" }, { origin: "http://evil.example" });
    assert.equal(r.status, 403);
    assert.equal(translationCalls.length, 0, "跨源请求不能触发外部翻译");

    translationMode = "bing";
    translationCalls.length = 0;
    globalThis.fetch = (async () => ({ ok: false, status: 502, body: { cancel: async () => undefined } })) as any;
    r = await editBoot.call("POST", "/skill/translate", { text: "Hello" });
    assert.equal(r.status, 502);
    assert.match(r.payload.error.message, /翻译服务暂时不可用/);
  } finally {
    globalThis.fetch = realFetch;
  }

  // 同源保护同样覆盖编辑接口
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill" }, { origin: "http://evil.example" });
  assert.equal(r.status, 403);
  r = await editBoot.call("POST", "/skill/save", { name: "user-skill", content: rawA, baseRevision: concurrentRevision }, { origin: "http://evil.example" });
  assert.equal(r.status, 403);
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill" }, { "sec-fetch-site": "cross-site" });
  assert.equal(r.status, 403);
  r = await editBoot.call("POST", "/skill/read", { name: "user-skill" }, { host: "evil.example" });
  assert.equal(r.status, 403);

  // 帮我选：宿主用独立辅助模型做一次性调用，不接会话、不写输入框。
  r = await first.call("POST", "/skill/pick", { prompt: "帮我挑技能" });
  assert.equal(r.status, 503);
  assert.match(r.payload.error.message, /独立辅助模型通道不可用/);
  assert.match(r.payload.error.message, /没有发到主会话/);
  const auxSelects: any[] = [];
  const preparedCalls: any[] = [];
  const streamCalls: any[] = [];
  const pickBoot = await bootEditable([], {
    auxiliaryModel: {
      async select(task: unknown, _warn: unknown, primary: unknown, signal: AbortSignal) {
        auxSelects.push({ task, primary, signal });
        return {
          route: { provider: "mock-provider", model: "mock-flash" },
          configure(controls: Record<string, unknown>) { return { ...controls, reasoningEffort: "low" }; },
        };
      },
    },
    llm: {
      async prepareCall(config: Record<string, unknown>, _signal: AbortSignal, configure?: (controls: Record<string, unknown>, info: Record<string, unknown>) => Record<string, unknown>) {
        preparedCalls.push(config);
        const controls = configure ? configure({ maxTokens: config.maxTokens }, { reasoning: { efforts: [{ id: "low" }] } }) : {};
        return {
          config: { ...config, ...controls },
          async *stream(options: Record<string, unknown>) {
            streamCalls.push(options);
            yield { type: "text-delta", index: 0, text: "<skill-hub-picks>" };
            yield { type: "text-delta", index: 0, text: "{\"summary\":\"临时挑选\",\"picks\":[{\"name\":\"td-sharpen\",\"reason\":\"先磨清需求\"}]}" };
            yield { type: "text-delta", index: 0, text: "</skill-hub-picks>" };
            yield { type: "finish", reason: { kind: "stop" } };
          },
        };
      },
    },
  });
  let pickResponse = await pickBoot.call("POST", "/skill/pick", { prompt: "帮我挑技能" });
  assert.equal(pickResponse.status, 200);
  assert.equal(pickResponse.payload.value.provider, "mock-provider");
  assert.equal(pickResponse.payload.value.model, "mock-flash");
  assert.match(pickResponse.payload.value.text, /<skill-hub-picks>/);
  assert.equal(auxSelects.length, 1);
  assert.equal(auxSelects[0].task.id, "skill-hub-pick");
  assert.equal(auxSelects[0].task.defaultModel, "auxiliary");
  assert.equal(auxSelects[0].primary, undefined);
  assert.ok(auxSelects[0].signal instanceof AbortSignal);
  assert.equal(preparedCalls[0].provider, "mock-provider");
  assert.equal(preparedCalls[0].model, "mock-flash");
  assert.equal(preparedCalls[0].maxTokens, 800);
  const streamOptions = streamCalls[0] as any;
  assert.equal(streamOptions.purpose, "skill-hub-pick");
  assert.equal(streamOptions.messages.length, 1);
  assert.equal(streamOptions.messages[0].role, "user");
  assert.deepEqual(streamOptions.messages[0].content, [{ type: "text", text: "帮我挑技能" }]);
  assert.equal(streamOptions.messages[0].source.kind, "dsh-skill-hub-pick");
  assert.equal("sessionId" in streamOptions, false, "一次性辅助调用不能绑定或写入用户主会话");
  assert.equal(streamOptions.reasoningEffort, "low");
  r = await pickBoot.call("POST", "/skill/pick", { prompt: "   " });
  assert.equal(r.status, 400);
  r = await pickBoot.call("POST", "/skill/pick", { prompt: "x".repeat(24_001) });
  assert.equal(r.status, 413);

  console.log("HOST_API_SMOKE_OK: original skill descriptions, card-only mutations, category move, reorder, hide/restore, usage, persistence, v1 migration, removed admin routes, loopback guard, source-based tags for poteto/matt/official/installed, editable skill read/save, revision conflicts, validation rollback, read-only protection, concurrent saves, file tree and auxiliary files, structured frontmatter/body editing, invocation toggles, explicit translation with code/link protection and Bing→Google fallback, one-shot auxiliary model skill pick without session binding");
} finally {
  await fs.rm(testHome, { recursive: true, force: true });
}
