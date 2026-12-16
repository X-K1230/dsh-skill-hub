import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const { apply } = await import(new URL("../dist/index.js", import.meta.url).href) as typeof import("../src/index.js");

const here = path.dirname(fileURLToPath(import.meta.url));
const testHome = path.join(here, "..", ".test-dsh-home");
await fs.rm(testHome, { recursive: true, force: true });
process.env.DSH_HOME = testHome;

async function boot() {
  let route: any;
  const requestedOptions: unknown[] = [];
  const ctx: any = {
    effect(fn: () => unknown) { return fn(); },
    webServer: { register(value: any) { route = value; return () => {}; } },
    skills: {
      async list(options: unknown) {
        requestedOptions.push(options);
        return [
          { name: "td-architect", description: "Plan types before writing code.", whenToUse: "Non-trivial design work.", invocation: { userInvocable: true, modelInvocable: true }, source: "user-dsh", provider: "filesystem" },
          { name: "custom-review-skill", description: "Review a change.", invocation: { userInvocable: true, modelInvocable: true }, source: "bundled", provider: "bundled" },
          { name: "   ", description: "Ignored malformed entry." },
        ];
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

try {
  const { call, requestedOptions } = await boot();
  const testCwd = path.resolve(here, "..");
  let r = await call("GET", `/catalog?cwd=${encodeURIComponent(testCwd)}`);
  assert.equal(r.status, 200);
  assert.deepEqual(requestedOptions.at(-1), { cwd: testCwd });
  let catalog = r.payload.value;
  assert.equal(catalog.stats.total, 2);
  assert.equal(catalog.skills.find((s: any) => s.name === "td-architect").kind, "poteto");
  assert.equal(catalog.skills.find((s: any) => s.name === "custom-review-skill").kind, "installed");

  const categoryId = catalog.categories.find((c: any) => c.id !== "other").id;
  r = await call("POST", "/skill/update", { name: "custom-review-skill", patch: { title: "变更审查", summary: "检查改动风险。", scenario: "提交代码前。", categoryId, hidden: true } });
  assert.equal(r.status, 200);
  assert.equal(r.payload.value.saved, true);
  r = await call("POST", "/usage/bump", { name: "custom-review-skill" });
  assert.equal(r.payload.value.count, 1);
  r = await call("POST", "/usage/bump", { name: "custom-review-skill" });
  assert.equal(r.payload.value.count, 2);
  r = await call("POST", "/category/upsert", { name: "发布检查", description: "上线前的确认。", icon: "shield" });
  assert.equal(r.status, 200);
  const newCategory = r.payload.value;
  assert.equal(newCategory.builtin, undefined);
  r = await call("POST", "/skill/update", { name: "custom-review-skill", patch: { categoryId: newCategory.id, hidden: false } });
  assert.equal(r.status, 200);

  const second = await boot();
  r = await second.call("GET", "/catalog");
  catalog = r.payload.value;
  let item = catalog.skills.find((s: any) => s.name === "custom-review-skill");
  assert.equal(item.title, "变更审查");
  assert.equal(item.summary, "检查改动风险。");
  assert.equal(item.scenario, "提交代码前。");
  assert.equal(item.categoryId, newCategory.id);
  assert.equal(item.hidden, false);
  assert.equal(item.usageCount, 2);
  assert.equal(item.customized, true);
  assert.equal(catalog.stats.inserted, 2);
  assert.equal(catalog.stats.customized, 1);

  r = await second.call("POST", "/category/delete", { id: newCategory.id });
  assert.equal(r.status, 200);
  r = await second.call("POST", "/category/delete", { id: "other" });
  assert.equal(r.status, 400);
  r = await second.call("GET", "/catalog");
  item = r.payload.value.skills.find((s: any) => s.name === "custom-review-skill");
  assert.equal(item.categoryId, "other");
  assert.equal(item.title, "变更审查");

  r = await second.call("POST", "/skill/update", { name: "custom-review-skill", patch: { unexpected: "x" } });
  assert.equal(r.status, 400);
  r = await second.call("POST", "/skill/reset", { name: "custom-review-skill" });
  assert.equal(r.status, 200);
  r = await second.call("GET", "/catalog");
  item = r.payload.value.skills.find((s: any) => s.name === "custom-review-skill");
  assert.equal(item.title, "custom-review-skill");
  assert.equal(item.summary, "Review a change.");
  assert.equal(item.customized, false);
  assert.equal(item.usageCount, 2);

  r = await second.call("GET", "/catalog", undefined, { host: "evil.example" });
  assert.equal(r.status, 403);
  r = await second.call("GET", "/catalog", undefined, { origin: "http://evil.example" });
  assert.equal(r.status, 403);
  r = await second.call("GET", "/missing");
  assert.equal(r.status, 404);
  console.log("HOST_API_SMOKE_OK: catalog, cwd forwarding, persistence, overrides, usage, categories, reset, loopback guard");
} finally {
  await fs.rm(testHome, { recursive: true, force: true });
}
