import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
let code = fs.readFileSync(path.join(here, "..", "dist", "client.js"), "utf8");
const exportMarker = "module.exports = { inject, apply };";
assert.equal(code.includes(exportMarker), true);
code = code.replace(exportMarker, "module.exports = { inject, apply, __test: { insertCommand, G, browseModel, normalizeCatalog, scenarioParts } };");
const examples: Record<string, string> = JSON.parse(fs.readFileSync(path.join(here, "prompt-examples.json"), "utf8"));
const canonical = (name: string) => `/${name}\n例：${examples[name]}`;

const sandbox: any = {
  console,
  window: {
    __ModuleLoader__: { load(this: any, definition: any) { this.definition = definition; } },
    addEventListener() {},
    removeEventListener() {},
    innerWidth: 1400,
    innerHeight: 900,
  },
  document: undefined,
  setTimeout,
  clearTimeout,
  requestAnimationFrame() { return 1; },
  cancelAnimationFrame() {},
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(code, sandbox, { filename: "dsh-skill-hub/dist/client.js" });
const definition = sandbox.window.__ModuleLoader__.definition;
assert.equal(definition.id, "dsh-skill-hub");
const reactStub = { createElement() {}, useState() {}, useEffect() {}, useLayoutEffect() {}, useRef() {}, useReducer() {} };
const ReactDOMStub = { createPortal() {} };
const exported = definition.factory((id: string) => id === "react" ? reactStub : ReactDOMStub);
assert.equal(typeof exported.apply, "function");
assert.equal(JSON.stringify(Array.from(exported.inject)), JSON.stringify(["slots"]));
const { insertCommand, G, browseModel, normalizeCatalog, scenarioParts } = exported.__test;
const same = (actual: unknown, expected: unknown) => assert.equal(JSON.stringify(actual), JSON.stringify(expected));

const mockCatalog = {
  categories: [
    { id: "workflow", name: "思考与方案", icon: "compass" },
    { id: "code", name: "编码与重构", icon: "code" },
    { id: "verify", name: "验证与调试", icon: "shield" },
  ],
  skills: [
    { name: "td-architect", title: "架构先行", summary: "先设计再写代码", scenario: "改架构", kind: "poteto", categoryId: "workflow", hidden: false, usageCount: 2 },
    { name: "td-typescript-best-practices", title: "TS 类型", summary: "收紧类型边界", scenario: "写 TS", kind: "poteto", categoryId: "code", hidden: false, usageCount: 1 },
    { name: "td-hidden", title: "隐藏工作法", summary: "不应出现", scenario: "测试隐藏", kind: "poteto", categoryId: "code", hidden: true, usageCount: 0 },
    { name: "dsh-doc", title: "DSH 文档", summary: "查询 DSH 能力", scenario: "写插件", kind: "builtin", categoryId: "code", hidden: false, usageCount: 0 },
    { name: "bailian-cli", title: "百炼命令行", summary: "管理百炼资源", scenario: "调用百炼", kind: "builtin", categoryId: "workflow", hidden: false, usageCount: 0 },
    { name: "third-party", title: "第三方插件", summary: "社区提供的扩展", scenario: "使用已装扩展", kind: "installed", categoryId: "verify", hidden: false, usageCount: 0 },
  ],
};
const namesOf = (model: any) => Array.from(model.matches, (skill: any) => skill.name).sort();
const allModel = browseModel(mockCatalog, { query: "", activeCat: "all", activeTag: "all" });
same(namesOf(allModel), ["bailian-cli", "dsh-doc", "td-architect", "td-typescript-best-practices", "third-party"]);
same(Array.from(allModel.tags, (tag: any) => [tag.id, tag.label, tag.count]), [["poteto", "土豆工作法", 2], ["builtin", "DSH 自带", 2], ["installed", "已装扩展", 1]]);
same(browseModel(mockCatalog, { query: "", activeCat: "all", activeTag: "poteto" }).matches.map((skill: any) => skill.name).sort(), ["td-architect", "td-typescript-best-practices"]);
same(browseModel(mockCatalog, { query: "", activeCat: "code", activeTag: "poteto" }).matches.map((skill: any) => skill.name), ["td-typescript-best-practices"]);
const codeScoped = browseModel(mockCatalog, { query: "", activeCat: "code", activeTag: "poteto" });
same(Array.from(codeScoped.tags, (tag: any) => [tag.id, tag.count]), [["poteto", 1], ["builtin", 1], ["installed", 0]]);
same(browseModel(mockCatalog, { query: "边界", activeCat: "all", activeTag: "poteto" }).matches.map((skill: any) => skill.name), ["td-typescript-best-practices"]);
same(Array.from(browseModel(mockCatalog, { query: "DSH", activeCat: "all", activeTag: "all" }).matches, (skill: any) => skill.name), ["dsh-doc"]);
same(namesOf(browseModel(mockCatalog, { query: "", activeCat: "all", activeTag: "不存在" })), ["bailian-cli", "dsh-doc", "td-architect", "td-typescript-best-practices", "third-party"]);
same(Array.from(browseModel(mockCatalog, { query: "", activeCat: "verify", activeTag: "poteto" }).filterNotes), ["标签「土豆工作法」"]);
same(Array.from(browseModel(null, { query: "", activeCat: "all", activeTag: "all" }).tags), []);

const legacyCatalog = normalizeCatalog({ categories: mockCatalog.categories, skills: [
  { name: "td-sharpen", scenario: "最佳场景里的旧说法", defaults: { scenario: "最佳场景里的旧说法" } },
  { name: "td-why", scenario: "只查提交历史", defaults: { scenario: "查设计的来龙去脉" } },
  { name: "dsh-doc", scenario: "查 DSH 文档", defaults: { scenario: "查 DSH 文档" } },
] });
same(legacyCatalog.skills[0].scenario, canonical("td-sharpen"));
same(legacyCatalog.skills[0].defaults.scenario, canonical("td-sharpen"));
same(legacyCatalog.skills[1].scenario, "只查提交历史");
same(legacyCatalog.skills[1].defaults.scenario, canonical("td-why"));
same(legacyCatalog.skills[2].scenario, "查 DSH 文档");
same(legacyCatalog.skills[2].defaults, { scenario: "查 DSH 文档" });
same(normalizeCatalog(legacyCatalog), legacyCatalog);
const currentCatalog = { skills: [
  { name: "td-sharpen", scenario: canonical("td-sharpen"), defaults: { scenario: canonical("td-sharpen") } },
  { name: "dsh-doc", scenario: "查 DSH 文档", defaults: { scenario: "查 DSH 文档" } },
] };
same(normalizeCatalog(currentCatalog), currentCatalog);
same(Object.keys(examples).length, 57);
assert.match(canonical("td-sharpen"), /^\/td-sharpen\n例：.+多格式导出/);
const cardParts = scenarioParts({ scenario: canonical("td-swarm") });
same(cardParts, { intro: "/td-swarm", example: examples["td-swarm"] });
same(scenarioParts({ scenario: "写插件时查文档" }), { intro: "写插件时查文档", example: "" });
same(scenarioParts({ scenario: "第一行\n例：第二行" }), { intro: "第一行", example: "第二行" });

let calls: any[] = [];
let inserted = true;
G.draft = "帮我看看";
G.composerActions = {
  captureInsertion() { return { draftRev: 3, start: 4, end: 4 }; },
  insertText(text: string, range: unknown) { calls.push(["insert", text, range]); return inserted; },
  setDraft(text: string) { calls.push(["draft", text]); },
};
same(insertCommand("td-architect"), { ok: true });
same(calls.at(-1), ["insert", " /td-architect ", { draftRev: 3, start: 4, end: 4 }]);

G.draft = "";
same(insertCommand("td-mode"), { ok: true });
same(calls.at(-1), ["insert", "/td-mode ", { draftRev: 3, start: 4, end: 4 }]);

G.draft = "ab";
G.composerActions.captureInsertion = () => ({ draftRev: 8, start: 1, end: 1 });
same(insertCommand("td-why"), { ok: true });
same(calls.at(-1), ["insert", "/td-why ", { draftRev: 8, start: 1, end: 1 }]);

calls = [];
G.draft = "请用 /td-architect 做设计";
same(insertCommand("td-architect"), { ok: true, existing: true });
same(calls, []);

G.draft = "/td-architect  /td-architect ";
same(insertCommand("td-architect"), { ok: true, deduped: true });
same(calls.at(-1), ["draft", "/td-architect "]);

G.draft = "请用 /td-architect 做设计 /td-architect 并评审";
same(insertCommand("td-architect"), { ok: true, deduped: true });
same(calls.at(-1), ["draft", "请用 /td-architect 做设计 并评审"]);

G.draft = "/td-architect-agent ";
same(insertCommand("td-architect"), { ok: true });
same(calls.at(-1), ["insert", "/td-architect ", { draftRev: 8, start: 1, end: 1 }]);

G.draft = "/td-architect";
same(insertCommand("td-architect"), { ok: true, existing: true });

inserted = false;
G.draft = "整理一下";
same(insertCommand("td-reflect"), { ok: true, fallback: true });
same(calls.at(-1), ["draft", "整理一下 /td-reflect "]);

G.draft = "/td-reflect  /td-reflect ";
same(insertCommand("td-reflect"), { ok: true, deduped: true });
same(calls.at(-1), ["draft", "/td-reflect "]);

G.composerActions = null;
assert.equal(insertCommand("td-why").ok, false);

let effects = 0;
let disposers = 0;
const cleanups: Array<() => void> = [];
const names: string[] = [];
exported.apply({
  slots: {
    inject(name: string, _callback: any) { names.push(name); return () => { disposers += 1; }; },
    register(options: any) { assert.ok(options.id.startsWith("dsh-skill-hub-")); return () => {}; },
  },
  effect(callback: () => any) { effects += 1; const cleanup = callback(); cleanups.push(cleanup); return cleanup; },
});
assert.equal(effects, 3);
for (const cleanup of cleanups) cleanup();
assert.equal(disposers, 3);
assert.deepEqual(names, ["conversation.input.left", "conversation.input.overlay", "shell.overlay"]);
console.log("CLIENT_SMOKE_OK: bundle exports, three tracked slot registrations, native insertion, idempotent command merge, whole-draft fallback, scenario/query/tag filtering, 57 prompt examples, legacy td-scenario compatibility");
