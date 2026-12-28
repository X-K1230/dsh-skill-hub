import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
let code = fs.readFileSync(path.join(here, "..", "dist", "client.js"), "utf8");
const exportMarker = "module.exports = { inject, apply };";
assert.equal(code.includes(exportMarker), true);
code = code.replace(exportMarker, "module.exports = { inject, apply, __test: { insertCommand, G, browseModel, swapItems, SkillCard, centerPanel } };");
const examples: Record<string, string> = JSON.parse(fs.readFileSync(path.join(here, "prompt-examples.json"), "utf8"));

const reactStub = {
  Fragment: "Fragment",
  createElement(type: unknown, props: Record<string, unknown> | null, ...children: unknown[]) { return { type, props: props || {}, children }; },
  useState() {}, useEffect() {}, useLayoutEffect() {}, useRef() {}, useReducer() {},
};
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
const exported = definition.factory((id: string) => id === "react" ? reactStub : { createPortal() {} });
assert.equal(typeof exported.apply, "function");
assert.equal(JSON.stringify(Array.from(exported.inject)), JSON.stringify(["slots"]));
const { insertCommand, G, browseModel, swapItems, SkillCard, centerPanel } = exported.__test;
const same = (actual: unknown, expected: unknown) => assert.equal(JSON.stringify(actual), JSON.stringify(expected));

const categories = [
  { id: "workflow", name: "思考与方案", description: "先把需求想透", icon: "compass", builtin: true, count: 3, visibleCount: 3 },
  { id: "code", name: "编码与重构", description: "写更清晰的代码", icon: "code", builtin: true, count: 3, visibleCount: 2 },
  { id: "verify", name: "验证与调试", description: "用证据验收", icon: "shield", builtin: true, count: 1, visibleCount: 1 },
  { id: "other", name: "其他", description: "未归类", icon: "box", builtin: true, count: 0, visibleCount: 0 },
];
const makeSkill = (name: string, kind: any, categoryId: string, fields: Record<string, unknown>) => ({
  name, title: name, command: `/${name}`, kind, source: "", summary: "", example: "", categoryId, hidden: false,
  userInvocable: true, modelInvocable: true, usageCount: 0, lastUsedAt: null, customized: false, ...fields,
});
const skills = [
  makeSkill("td-architect", "poteto", "workflow", { title: "架构先行", summary: "先画出类型、接口和数据流，再写代码。", example: "先帮我设计这个改动的接口和数据流。", usageCount: 2 }),
  makeSkill("td-sharpen", "poteto", "workflow", { title: "把需求磨锋利", summary: "把任务写清楚：目标、范围和验收标准。", example: "把需求磨锋利：给文档工具加多格式导出，不扩范围，说清目标和验收。", usageCount: 1 }),
  makeSkill("bailian-cli", "builtin", "workflow", { title: "百炼命令行中心", summary: "管理百炼资源。", example: "查看当前工作空间。" }),
  makeSkill("td-typescript-best-practices", "poteto", "code", { title: "TS 类型最佳实践", summary: "用类型挡住非法状态。", example: "帮我看看这些类型有没有漏掉的状态。", usageCount: 3 }),
  makeSkill("td-hidden", "poteto", "code", { title: "隐藏工作法", summary: "已经收起的技能原文。", example: "测试已卸载视图。", hidden: true, customized: true }),
  makeSkill("dsh-doc", "builtin", "code", { title: "DSH 文档", summary: "查询 DSH 的真实实现。", example: "查一下这个插槽在哪个包注册。" }),
  makeSkill("third-party", "installed", "verify", { title: "第三方插件", summary: "社区提供的扩展，没有示例。", kind: "installed" }),
];
const mockCatalog = { categories, skills, stats: { total: 7, visible: 6, categories: 3, customized: 1, inserted: 3 } };
const names = (items: any) => Array.from(items, (skill: any) => skill.name);
const allState = { query: "", activeCat: "all", activeTag: "all", showHidden: false };

const allModel = browseModel(mockCatalog, allState);
same(names(allModel.matches), ["td-architect", "td-sharpen", "bailian-cli", "td-typescript-best-practices", "dsh-doc", "third-party"]);
same(names(allModel.visible), names(allModel.matches));
same(names(allModel.hiddenSkills), ["td-hidden"]);
assert.equal(allModel.hiddenCount, 1);
assert.equal(allModel.totalVisible, 6);
assert.equal(allModel.showingRemoved, false);
same(Array.from(allModel.tags, (tag: any) => [tag.id, tag.label, tag.count, tag.total]), [["poteto", "土豆工作法", 3, 3], ["builtin", "DSH 自带", 2, 2], ["installed", "已装扩展", 1, 1]]);
same(allModel.groups.map((group: any) => [group.category.id, names(group.items)]), [
  ["workflow", ["td-architect", "td-sharpen", "bailian-cli"]],
  ["code", ["td-typescript-best-practices", "dsh-doc"]],
  ["verify", ["third-party"]],
]);

same(names(browseModel(mockCatalog, { ...allState, activeTag: "poteto" }).matches), ["td-architect", "td-sharpen", "td-typescript-best-practices"]);
const codeScoped = browseModel(mockCatalog, { ...allState, activeCat: "code", activeTag: "poteto" });
same(names(codeScoped.matches), ["td-typescript-best-practices"]);
same(Array.from(codeScoped.tags, (tag: any) => [tag.id, tag.count, tag.total]), [["poteto", 1, 3], ["builtin", 1, 2], ["installed", 0, 1]]);
same(browseModel(mockCatalog, { ...allState, query: "验收标准" }).matches.map((skill: any) => skill.name), ["td-sharpen"]);
same(browseModel(mockCatalog, { ...allState, query: "多格式导出", activeTag: "installed" }).matches.map((skill: any) => skill.name), []);
same(browseModel(mockCatalog, { ...allState, query: "多格式导出" }).matches.map((skill: any) => skill.name), ["td-sharpen"]);
same(browseModel(mockCatalog, { ...allState, query: "dsh-doc" }).matches.map((skill: any) => skill.name), ["dsh-doc"]);
same(names(browseModel(mockCatalog, { ...allState, activeTag: "不存在" }).matches), names(allModel.matches));
const filtered = browseModel(mockCatalog, { ...allState, activeCat: "verify", activeTag: "poteto" });
same(names(filtered.matches), []);
same(Array.from(filtered.filterNotes), ["标签「土豆工作法」"]);
assert.equal(filtered.activeCategory && filtered.activeCategory.id, "verify");

const removed = browseModel(mockCatalog, { ...allState, showHidden: true, activeTag: "builtin", activeCat: "code" });
assert.equal(removed.showingRemoved, true);
assert.equal(removed.activeTag, "all");
same(names(removed.matches), ["td-hidden"]);
same(removed.groups.map((group: any) => [group.category.id, names(group.items)]), [["code", ["td-hidden"]]]);
same(names(browseModel(mockCatalog, { ...allState, showHidden: true, query: "技能原文" }).matches), ["td-hidden"]);
same(names(browseModel({ ...mockCatalog, skills: skills.map((skill) => ({ ...skill, hidden: false })) }, { ...allState, showHidden: true }).matches), []);
same(Array.from(browseModel(null, allState).tags), []);
same(names(browseModel(null, allState).matches), []);

const original = ["a", "b", "c", "d"];
same(swapItems(original, 1, 3), ["a", "d", "c", "b"]);
same(swapItems(original, 0, 1), ["b", "a", "c", "d"]);
same(swapItems(original, 2, 2), original);
same(swapItems(original, -1, 2), original);
same(swapItems(original, 0, 4), original);
same(original, ["a", "b", "c", "d"]);
const unchanged = swapItems(original, 0, 0);
assert.notEqual(unchanged, original);

same(centerPanel(1400, 900), { left: 250, bottom: 130, width: 900, height: 640 });
same(centerPanel(1000, 600), { left: 50, bottom: 12, width: 900, height: 576 });
same(centerPanel(700, 500), { left: 8, bottom: 12, width: 684, height: 476 });
for (const [vw, vh] of [[1920, 1080], [1280, 820], [1101, 731], [480, 320]]) {
  const pos = centerPanel(vw, vh);
  assert.equal(pos.left, vw - pos.width - pos.left);
  assert.equal(pos.bottom, vh - pos.height - pos.bottom);
  assert.ok(pos.left >= 8 && pos.bottom >= 12);
  assert.ok(pos.width <= vw - 16 && pos.height <= vh - 24);
}

type Node = { type: unknown; props: Record<string, any>; children: unknown[] };
function walk(node: unknown, seen: Node[] = []): Node[] {
  if (Array.isArray(node)) { for (const child of node) walk(child, seen); }
  else if (node && typeof node === "object" && "type" in node) {
    const current = node as Node;
    seen.push(current);
    for (const child of current.children || []) walk(child, seen);
  }
  return seen;
}
function text(node: unknown): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  if (node && typeof node === "object" && "children" in node) return text((node as Node).children);
  return "";
}
function renderSkill(skill: any, overrides: Record<string, unknown> = {}) {
  const calls = { pick: 0, moves: [] as number[], categories: [] as string[], removed: 0, restored: 0 };
  const props = {
    skill, category: categories.find((item) => item.id === skill.categoryId), categories, tone: { color: "#2563eb", soft: "rgba(0,0,0,.1)" },
    busy: false, canMoveUp: true, canMoveDown: true,
    onPick() { calls.pick += 1; }, onMove(direction: number) { calls.moves.push(direction); },
    onCategory(id: string) { calls.categories.push(id); }, onRemove() { calls.removed += 1; }, onRestore() { calls.restored += 1; },
    ...overrides,
  };
  const tree = SkillCard(props) as unknown;
  const nodes = walk(tree);
  const actions = nodes.filter((node) => typeof node.props["data-skh-action"] === "string");
  return { tree, nodes, actions, calls, props };
}

const visible = renderSkill(skills[1]);
same(visible.actions.map((node) => node.props["data-skh-action"]), ["category", "up", "down", "remove"]);
assert.equal(visible.actions[0]!.type, "select");
assert.equal(visible.actions[0]!.props.value, "workflow");
assert.equal(visible.actions[0]!.props["aria-label"], "调整「把需求磨锋利」的分类");
same(walk(visible.actions[0]!.children).filter((option) => option.type === "option").map(text), ["思考与方案", "编码与重构", "验证与调试", "其他"]);
const up = visible.actions.find((node) => node.props["data-skh-action"] === "up")!;
const down = visible.actions.find((node) => node.props["data-skh-action"] === "down")!;
const remove = visible.actions.find((node) => node.props["data-skh-action"] === "remove")!;
const pick = visible.nodes.find((node) => node.type === "button" && String(node.props.className).includes("skh-card-main"))!;
assert.ok(pick);
assert.equal(pick.props.disabled, false);
assert.ok(text(pick).includes("插入"));
up.props.onClick();
down.props.onClick();
remove.props.onClick();
pick.props.onClick();
visible.actions[0]!.props.onChange({ target: { value: "code" } });
same(visible.calls, { pick: 1, moves: [-1, 1], categories: ["code"], removed: 1, restored: 0 });
assert.equal(up.props["aria-label"], "上移「把需求磨锋利」");
assert.equal(down.props["aria-label"], "下移「把需求磨锋利」");
assert.equal(remove.props["aria-label"], "卸载「把需求磨锋利」");
assert.equal(text(up), "上移");
assert.equal(text(down), "下移");
assert.equal(text(remove), "卸载");
const summary = visible.nodes.find((node) => String(node.props.className || "").includes("skh-card-summary"))!;
assert.equal(summary.props.title, skills[1]!.summary);
assert.equal(text(summary), skills[1]!.summary);
const example = visible.nodes.find((node) => String(node.props.className || "").includes("skh-card-example"))!;
assert.ok(text(example).includes(skills[1]!.example));
assert.ok(!text(visible.tree).includes("最佳场景"));
assert.ok(visible.nodes.every((node) => !(node.type === "button" && walk(node.children).some((child) => child.type === "button"))));

const top = renderSkill(skills[0], { canMoveUp: false });
assert.equal(top.actions.find((node) => node.props["data-skh-action"] === "up")!.props.disabled, true);
assert.equal(top.actions.find((node) => node.props["data-skh-action"] === "down")!.props.disabled, false);
assert.equal(top.actions.find((node) => node.props["data-skh-action"] === "remove")!.props.disabled, false);
assert.ok(top.actions.find((node) => node.props["data-skh-action"] === "up")!.props.title.includes("第一项"));
const bottom = renderSkill(skills[0], { canMoveDown: false });
assert.equal(bottom.actions.find((node) => node.props["data-skh-action"] === "down")!.props.disabled, true);
assert.equal(bottom.actions.find((node) => node.props["data-skh-action"] === "up")!.props.disabled, false);
const busy = renderSkill(skills[0], { busy: true });
assert.ok(String(busy.nodes.find((node) => String(node.props.className || "").includes("skh-card-main"))!.props.className).includes("skh-card"));
assert.ok(busy.nodes.some((node) => String(node.props.className || "").includes("is-busy")));
assert.ok(busy.actions.every((node) => node.props.disabled === true));

const plain = renderSkill(skills[6]);
assert.equal(plain.nodes.some((node) => String(node.props.className || "").includes("skh-card-example")), false);
assert.equal(text(plain.nodes.find((node) => String(node.props.className || "").includes("skh-card-summary"))!), skills[6]!.summary);
assert.equal(plain.actions.length, 4);

const hidden = renderSkill(skills[4]);
same(hidden.actions.map((node) => node.props["data-skh-action"]), ["restore"]);
assert.equal(hidden.nodes.find((node) => String(node.props.className || "").includes("skh-card-main"))!.props.disabled, true);
assert.ok(!hidden.nodes.some((node) => node.type === "select"));
assert.ok(text(hidden.tree).includes("已卸载"));
assert.ok(text(hidden.tree).includes("技能和文件仍在"));
assert.equal(text(hidden.nodes.find((node) => String(node.props.className || "").includes("skh-card-summary"))!), skills[4]!.summary);
hidden.actions[0]!.props.onClick();
assert.equal(hidden.calls.restored, 1);
assert.equal(hidden.calls.removed, 0);
assert.equal(renderSkill(skills[4], { busy: true }).actions[0]!.props.disabled, true);

assert.equal(Object.keys(examples).length, 57);
assert.match(examples["td-sharpen"] || "", /多格式导出/);
assert.equal(code.includes("管理技能"), false);
assert.equal(code.includes("最佳场景"), false);
assert.equal(code.includes("shell.overlay"), false);
assert.equal(code.includes("skh-mgr-"), false);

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

G.draft = "开头 /td-why 中间 /td-why 结尾 /td-why";
same(insertCommand("td-why"), { ok: true, deduped: true });
same(calls.at(-1), ["draft", "开头 /td-why 中间 结尾 "]);

G.draft = "/td-why\n请分析原因 /td-why";
same(insertCommand("td-why"), { ok: true, deduped: true });
same(calls.at(-1), ["draft", "/td-why\n请分析原因 "]);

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
const cleanups: Array<(() => void) | undefined> = [];
const registered: any[] = [];
exported.apply({
  get(name: string) {
    assert.equal(name, "slots");
    return {
      inject(slotName: string, _callback: any) { registered.push(slotName); return () => { disposers += 1; }; },
      register(options: any) { assert.ok(options.id.startsWith("dsh-skill-hub-")); return () => {}; },
    };
  },
  effect(callback: () => any) { effects += 1; const cleanup = callback(); cleanups.push(cleanup); return cleanup; },
});
assert.equal(effects, 3);
for (const cleanup of cleanups) cleanup?.();
assert.equal(disposers, 2);
assert.deepEqual(registered, ["conversation.input.left", "conversation.input.overlay"]);
console.log("CLIENT_SMOKE_OK: ordered cards, original descriptions, inline category/move/remove/restore controls, hidden view, busy and boundary states, native insertion, idempotent command merge, whole-draft fallback, two slots");
