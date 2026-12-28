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
  { name: "dsh-doc", description: "查询 DSH 文档与真实实现。", invocation: { userInvocable: true, modelInvocable: true }, source: "bundled", provider: "bundled" },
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
  console.log("HOST_API_SMOKE_OK: original skill descriptions, card-only mutations, category move, reorder, hide/restore, usage, persistence, v1 migration, removed admin routes, loopback guard");
} finally {
  await fs.rm(testHome, { recursive: true, force: true });
}
