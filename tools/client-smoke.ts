import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
let code = fs.readFileSync(path.join(here, "..", "dist", "client.js"), "utf8");
const exportMarker = "module.exports = { inject, apply };";
assert.equal(code.includes(exportMarker), true);
code = code.replace(exportMarker, "module.exports = { inject, apply, __test: { insertCommand, chooseSkill, G, browseModel, swapItems, SkillCard, SkillEditor, editorDirty, centerPanel } };");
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
const { insertCommand, chooseSkill, G, browseModel, swapItems, SkillCard, SkillEditor, editorDirty, centerPanel } = exported.__test;
const same = (actual: unknown, expected: unknown) => assert.equal(JSON.stringify(actual), JSON.stringify(expected));

const categories = [
  { id: "workflow", name: "思考与方案", description: "先把需求想透", icon: "compass", builtin: true, count: 3, visibleCount: 3 },
  { id: "code", name: "编码与重构", description: "写更清晰的代码", icon: "code", builtin: true, count: 3, visibleCount: 2 },
  { id: "verify", name: "验证与调试", description: "用证据验收", icon: "shield", builtin: true, count: 1, visibleCount: 1 },
  { id: "other", name: "其他", description: "未归类", icon: "box", builtin: true, count: 0, visibleCount: 0 },
];
const BUILTIN_READONLY = "内置技能随 DSH 安装包提供，不能在技能中心编辑。";
const makeSkill = (name: string, kind: any, categoryId: string, fields: Record<string, unknown>) => ({
  name, title: name, command: `/${name}`, kind, source: "", summary: "", example: "", categoryId, hidden: false,
  userInvocable: true, modelInvocable: true, usageCount: 0, lastUsedAt: null, customized: false,
  editable: true, editBlockedReason: null, ...fields,
});
const skills = [
  makeSkill("td-architect", "poteto", "workflow", { title: "架构先行", summary: "先画出类型、接口和数据流，再写代码。", example: "先帮我设计这个改动的接口和数据流。", usageCount: 2 }),
  makeSkill("td-sharpen", "poteto", "workflow", { title: "把需求磨锋利", summary: "把任务写清楚：目标、范围和验收标准。", example: "把需求磨锋利：给文档工具加多格式导出，不扩范围，说清目标和验收。", usageCount: 1 }),
  makeSkill("bailian-cli", "installed", "workflow", { title: "百炼命令行中心", summary: "管理百炼资源。", example: "查看当前工作空间。", editable: false, editBlockedReason: BUILTIN_READONLY }),
  makeSkill("td-typescript-best-practices", "poteto", "code", { title: "TS 类型最佳实践", summary: "用类型挡住非法状态。", example: "帮我看看这些类型有没有漏掉的状态。", usageCount: 3 }),
  makeSkill("td-hidden", "poteto", "code", { title: "隐藏工作法", summary: "已经收起的技能原文。", example: "测试已卸载视图。", hidden: true, customized: true }),
  makeSkill("dsh-doc", "builtin", "code", { title: "DSH 文档", summary: "查询 DSH 的真实实现。", example: "查一下这个插槽在哪个包注册。", editable: false, editBlockedReason: BUILTIN_READONLY }),
  makeSkill("third-party", "installed", "verify", { title: "第三方插件", summary: "社区提供的扩展，没有示例。", kind: "installed" }),
  makeSkill("code-review", "matt", "verify", { title: "代码审查：规范与规格", summary: "从固定基线起双轴审查改动。", example: "审查从 main 到当前分支的改动。" }),
];
const mockCatalog = { categories, skills, stats: { total: 8, visible: 7, categories: 3, customized: 1, inserted: 3 } };
const names = (items: any) => Array.from(items, (skill: any) => skill.name);
const allState = { query: "", activeCat: "all", activeTag: "all", showHidden: false };

const allModel = browseModel(mockCatalog, allState);
same(names(allModel.matches), ["td-architect", "td-sharpen", "bailian-cli", "td-typescript-best-practices", "dsh-doc", "third-party", "code-review"]);
same(names(allModel.visible), names(allModel.matches));
same(names(allModel.hiddenSkills), ["td-hidden"]);
assert.equal(allModel.hiddenCount, 1);
assert.equal(allModel.totalVisible, 7);
assert.equal(allModel.showingRemoved, false);
same(Array.from(allModel.tags, (tag: any) => [tag.id, tag.label, tag.count, tag.total]), [["poteto", "土豆工作法", 3, 3], ["matt", "Matt Pocock", 1, 1], ["builtin", "DSH 自带", 1, 1], ["installed", "已装扩展", 2, 2]]);
same(allModel.groups.map((group: any) => [group.category.id, names(group.items)]), [
  ["workflow", ["td-architect", "td-sharpen", "bailian-cli"]],
  ["code", ["td-typescript-best-practices", "dsh-doc"]],
  ["verify", ["third-party", "code-review"]],
]);

same(names(browseModel(mockCatalog, { ...allState, activeTag: "poteto" }).matches), ["td-architect", "td-sharpen", "td-typescript-best-practices"]);
same(names(browseModel(mockCatalog, { ...allState, activeTag: "matt" }).matches), ["code-review"]);
same(names(browseModel(mockCatalog, { ...allState, activeTag: "installed" }).matches), ["bailian-cli", "third-party"]);
const mattFilter = browseModel(mockCatalog, { ...allState, activeTag: "matt" });
same(Array.from(mattFilter.filterNotes), ["标签「Matt Pocock」"]);
const codeScoped = browseModel(mockCatalog, { ...allState, activeCat: "code", activeTag: "poteto" });
same(names(codeScoped.matches), ["td-typescript-best-practices"]);
same(Array.from(codeScoped.tags, (tag: any) => [tag.id, tag.count, tag.total]), [["poteto", 1, 3], ["matt", 0, 1], ["builtin", 1, 1], ["installed", 0, 2]]);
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
  const calls = { pick: 0, edit: 0, moves: [] as number[], categories: [] as string[], removed: 0, restored: 0 };
  const props = {
    skill, category: categories.find((item) => item.id === skill.categoryId), categories, tone: { color: "#2563eb", soft: "rgba(0,0,0,.1)" },
    busy: false, canMoveUp: true, canMoveDown: true,
    onPick() { calls.pick += 1; }, onEdit() { calls.edit += 1; }, onMove(direction: number) { calls.moves.push(direction); },
    onCategory(id: string) { calls.categories.push(id); }, onRemove() { calls.removed += 1; }, onRestore() { calls.restored += 1; },
    ...overrides,
  };
  const tree = SkillCard(props) as unknown;
  const nodes = walk(tree);
  const actions = nodes.filter((node) => typeof node.props["data-skh-action"] === "string");
  return { tree, nodes, actions, calls, props };
}

const visible = renderSkill(skills[1]);
same(visible.actions.map((node) => node.props["data-skh-action"]), ["category", "edit", "up", "down", "remove"]);
assert.equal(visible.actions[0]!.type, "select");
assert.equal(visible.actions[0]!.props.value, "workflow");
assert.equal(visible.actions[0]!.props["aria-label"], "调整「把需求磨锋利」的分类");
same(walk(visible.actions[0]!.children).filter((option) => option.type === "option").map(text), ["思考与方案", "编码与重构", "验证与调试", "其他"]);
const edit = visible.actions.find((node) => node.props["data-skh-action"] === "edit")!;
const up = visible.actions.find((node) => node.props["data-skh-action"] === "up")!;
const down = visible.actions.find((node) => node.props["data-skh-action"] === "down")!;
const remove = visible.actions.find((node) => node.props["data-skh-action"] === "remove")!;
const pick = visible.nodes.find((node) => node.type === "button" && String(node.props.className).includes("skh-card-main"))!;
assert.ok(pick);
assert.equal(pick.props.disabled, false);
assert.ok(text(pick).includes("插入"));
assert.equal(edit.props.disabled, false);
assert.equal(edit.props["aria-label"], "编辑「把需求磨锋利」");
assert.equal(edit.props.title, "编辑「把需求磨锋利」的 SKILL.md 文件");
assert.equal(text(edit), "编辑");
edit.props.onClick();
up.props.onClick();
down.props.onClick();
remove.props.onClick();
pick.props.onClick();
visible.actions[0]!.props.onChange({ target: { value: "code" } });
same(visible.calls, { pick: 1, edit: 1, moves: [-1, 1], categories: ["code"], removed: 1, restored: 0 });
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
assert.equal(plain.actions.length, 5);
assert.equal(plain.actions.find((node) => node.props["data-skh-action"] === "edit")!.props.disabled, false);

const readonly = renderSkill(skills[2]);
const readonlyEdit = readonly.actions.find((node) => node.props["data-skh-action"] === "edit")!;
assert.equal(readonlyEdit.props.disabled, true);
assert.equal(readonlyEdit.props.title, BUILTIN_READONLY);
assert.equal(readonlyEdit.props["aria-label"], "编辑「百炼命令行中心」");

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

// ---------- 技能编辑器：文件结构 + 结构化字段 + 原文模式 + 翻译 ----------
const originalBody = "# 正文\n\n原始内容。\n";
const editorOriginal = ["---", "name: td-sharpen", "description: 测试描述：帮用户把需求磨锋利。", "---", "", "# 正文", "", "原始内容。", ""].join("\n");
const baseMeta = { description: "测试描述：帮用户把需求磨锋利。", whenToUse: "", modelInvocable: true, userInvocable: true, body: originalBody };
const baseFiles = [
  { path: "scripts", type: "directory", size: 0, editable: false, main: false, reason: null },
  { path: "scripts/run.sh", type: "file", size: 123, editable: true, main: false, reason: null },
  { path: "references", type: "directory", size: 0, editable: false, main: false, reason: null },
  { path: "references/guide.md", type: "file", size: 456, editable: true, main: false, reason: null },
  { path: "assets", type: "directory", size: 0, editable: false, main: false, reason: null },
  { path: "assets/logo.png", type: "file", size: 2048, editable: false, main: false, reason: "二进制或媒体文件，只显示结构，不能在文本编辑器打开。" },
  { path: "SKILL.md", type: "file", size: editorOriginal.length, editable: true, main: true, reason: null },
];
const baseSession = {
  name: "td-sharpen", title: "把需求磨锋利", command: "/td-sharpen", path: "C:\\skills\\td-sharpen\\SKILL.md", root: "C:\\skills\\td-sharpen",
  files: baseFiles, filesTruncated: false, main: true, file: "SKILL.md", revision: "a".repeat(64), content: editorOriginal, original: editorOriginal,
  mode: "structured", metadata: { ...baseMeta }, originalMeta: { ...baseMeta }, otherFields: [{ key: "license", preview: "license: MIT" }],
  loading: false, saving: false, translating: null, loadError: null, saveError: null, confirmLeave: false, confirmSwitchFile: null,
};
function renderEditor(overrides: Record<string, unknown> = {}) {
  const calls = { back: 0, retry: 0, contents: [] as string[], metas: [] as any[], modes: [] as string[], translates: [] as string[], files: [] as string[], save: 0, continue: 0, discard: 0 };
  const tree = SkillEditor({
    session: { ...baseSession, ...overrides },
    onBack() { calls.back += 1; }, onRetry() { calls.retry += 1; }, onChangeContent(value: string) { calls.contents.push(value); },
    onMetaChange(patch: any) { calls.metas.push(patch); }, onModeChange(mode: string) { calls.modes.push(mode); }, onTranslate(field: string) { calls.translates.push(field); },
    onSelectFile(file: string) { calls.files.push(file); }, onSave() { calls.save += 1; }, onContinue() { calls.continue += 1; }, onDiscard() { calls.discard += 1; },
  }) as unknown;
  const nodes = walk(tree);
  const actions = nodes.filter((node) => typeof node.props["data-skh-action"] === "string");
  return { tree, nodes, actions, calls };
}
const actionOf = (view: { actions: Node[] }, name: string) => view.actions.find((node) => node.props["data-skh-action"] === name)!;
const metaInput = (view: { nodes: Node[] }, name: string) => view.nodes.find((node) => node.type === "textarea" && node.props["data-skh-meta-input"] === name)!;
const metaToggle = (view: { nodes: Node[] }, name: string) => view.nodes.find((node) => node.type === "input" && node.props["data-skh-meta-toggle"] === name)!;
const fileButton = (view: { nodes: Node[] }, path: string) => view.nodes.find((node) => node.props["data-skh-file"] === path)!;

const cleanEditor = renderEditor();
assert.equal(actionOf(cleanEditor, "save").props.disabled, true);
assert.equal(text(actionOf(cleanEditor, "save")), "保存修改");
assert.equal(actionOf(cleanEditor, "back").props.disabled, false);
actionOf(cleanEditor, "back").props.onClick();
assert.equal(cleanEditor.calls.back, 1);
assert.equal(actionOf(cleanEditor, "mode-structured").props["aria-selected"], true);
assert.equal(actionOf(cleanEditor, "mode-raw").props.disabled, false);
actionOf(cleanEditor, "mode-raw").props.onClick();
same(cleanEditor.calls.modes, ["raw"]);
assert.ok(text(cleanEditor.tree).includes("编辑「把需求磨锋利」"));
assert.ok(text(cleanEditor.tree).includes("与磁盘内容一致"));
assert.ok(text(cleanEditor.tree).includes("技能描述"));
assert.ok(text(cleanEditor.tree).includes("补充适用时机"));
assert.ok(text(cleanEditor.tree).includes("调用方式"));
assert.ok(text(cleanEditor.tree).includes("指令正文"));
assert.ok(text(cleanEditor.tree).includes("其他属性（1）"));
assert.ok(text(cleanEditor.tree).includes("license: MIT"));
const structuredForm = cleanEditor.nodes.find((node) => String(node.props.className || "").includes("skh-form"))!;
assert.equal(walk(structuredForm).some((node) => String(node.props.className || "").includes("skh-editor-status")), false, "底部状态栏必须在滚动表单之外，不能与字段提示重叠");

// 文件结构：主文件、目录、文本文件可切换；二进制禁用；显示 4 个文件
assert.ok(text(cleanEditor.tree).includes("4 个文件"));
same(["SKILL.md", "scripts/run.sh", "references/guide.md", "assets/logo.png"].map((p) => Boolean(fileButton(cleanEditor, p))), [true, true, true, true]);
assert.equal(fileButton(cleanEditor, "SKILL.md").props.disabled, true);
assert.equal(fileButton(cleanEditor, "SKILL.md").props.className.includes("is-active"), true);
assert.equal(fileButton(cleanEditor, "scripts/run.sh").props.disabled, false);
fileButton(cleanEditor, "scripts/run.sh").props.onClick();
same(cleanEditor.calls.files, ["scripts/run.sh"]);
assert.equal(fileButton(cleanEditor, "assets/logo.png").props.disabled, true);
assert.ok(fileButton(cleanEditor, "assets/logo.png").props.title.includes("二进制"));

// 结构化字段：描述、适用时机、调用方式、正文各自独立，改哪项只回传哪项
assert.equal(metaInput(cleanEditor, "description").props.value, baseMeta.description);
metaInput(cleanEditor, "description").props.onChange({ target: { value: "新的描述" } });
metaInput(cleanEditor, "whenToUse").props.onChange({ target: { value: "用户说 /磨锋利 时" } });
metaInput(cleanEditor, "body").props.onChange({ target: { value: "# 新正文" } });
assert.equal(metaToggle(cleanEditor, "modelInvocable").props.checked, true);
assert.equal(metaToggle(cleanEditor, "userInvocable").props.checked, true);
metaToggle(cleanEditor, "modelInvocable").props.onChange({ target: { checked: false } });
metaToggle(cleanEditor, "userInvocable").props.onChange({ target: { checked: false } });
same(cleanEditor.calls.metas, [{ description: "新的描述" }, { whenToUse: "用户说 /磨锋利 时" }, { body: "# 新正文" }, { modelInvocable: false }, { userInvocable: false }]);

// 翻译入口：三个字段各自触发，翻译中禁用保存/返回/字段操作
assert.equal(actionOf(cleanEditor, "translate-description").props.disabled, false);
assert.ok(actionOf(cleanEditor, "translate-description").props.title.includes("不会自动保存"));
actionOf(cleanEditor, "translate-description").props.onClick();
actionOf(cleanEditor, "translate-body").props.onClick();
same(cleanEditor.calls.translates, ["description", "body"]);
const translatingEditor = renderEditor({ translating: "body" });
assert.equal(actionOf(translatingEditor, "translate-body").props.disabled, true);
assert.ok(text(actionOf(translatingEditor, "translate-body")).includes("正在翻译"));
assert.equal(actionOf(translatingEditor, "save").props.disabled, true);
assert.equal(actionOf(translatingEditor, "back").props.disabled, true);
assert.equal(metaInput(translatingEditor, "body").props.disabled, true);
assert.ok(text(translatingEditor.tree).includes("正在翻译…"));

// 结构化脏状态与校验
const changedMeta = { ...baseMeta, description: "新的描述", body: originalBody + "\n补充一句" };
const dirtyEditor = renderEditor({ metadata: changedMeta });
assert.equal(actionOf(dirtyEditor, "save").props.disabled, false);
assert.ok(text(dirtyEditor.tree).includes("有未保存的修改"));
assert.equal(actionOf(dirtyEditor, "mode-raw").props.disabled, true);
assert.equal(actionOf(dirtyEditor, "mode-structured").props.disabled, false);
actionOf(dirtyEditor, "save").props.onClick();
assert.equal(dirtyEditor.calls.save, 1);
let savedByKey = 0;
metaInput(dirtyEditor, "body").props.onKeyDown({ ctrlKey: true, key: "s", preventDefault() { savedByKey += 1; } });
metaInput(dirtyEditor, "body").props.onKeyDown({ metaKey: true, key: "S", preventDefault() { savedByKey += 1; } });
assert.equal(dirtyEditor.calls.save, 3);
assert.equal(savedByKey, 2);
let untouched = 0;
metaInput(dirtyEditor, "body").props.onKeyDown({ ctrlKey: true, key: "x", preventDefault() { untouched += 1; } });
assert.equal(dirtyEditor.calls.save, 3);
assert.equal(untouched, 0);

const bothOff = renderEditor({ metadata: { ...baseMeta, modelInvocable: false, userInvocable: false } });
assert.equal(actionOf(bothOff, "save").props.disabled, true);
assert.ok(text(bothOff.tree).includes("至少要保留一种调用方式"));
assert.equal(actionOf(bothOff, "translate-whenToUse").props.disabled, true);
const emptyDescription = renderEditor({ metadata: { ...baseMeta, description: "   " } });
assert.equal(actionOf(emptyDescription, "save").props.disabled, true);
assert.ok(text(emptyDescription.tree).includes("技能描述不能为空"));
const longDescription = renderEditor({ metadata: { ...baseMeta, description: "字".repeat(1025) } });
assert.equal(actionOf(longDescription, "save").props.disabled, true);
assert.ok(text(longDescription.tree).includes("技能描述不能超过 1024 个字符"));

// 原文模式：整篇 Markdown 编辑 + Ctrl+S；主文件原文模式不提供整文件翻译
const rawOriginal = editorOriginal;
const rawDirty = rawOriginal + "\n补充一段";
const rawEditor = renderEditor({ mode: "raw" });
assert.equal(rawEditor.nodes.some((node) => node.props["data-skh-meta-input"]), false);
const rawArea = rawEditor.nodes.find((node) => node.type === "textarea" && node.props["data-skh-editor-input"] === "")!;
assert.equal(rawArea.props.value, rawOriginal);
assert.equal(actionOf(rawEditor, "translate-content"), undefined);
assert.ok(text(rawEditor.tree).includes("原文模式直接编辑整个 Markdown"));
rawArea.props.onChange({ target: { value: rawDirty } });
same(rawEditor.calls.contents, [rawDirty]);
assert.equal(actionOf(rawEditor, "save").props.disabled, true);
const rawDirtyEditor = renderEditor({ mode: "raw", content: rawDirty });
assert.equal(actionOf(rawDirtyEditor, "save").props.disabled, false);
assert.equal(actionOf(rawDirtyEditor, "mode-structured").props.disabled, true);
let rawSaved = 0;
rawDirtyEditor.nodes.find((node) => node.type === "textarea")!.props.onKeyDown({ ctrlKey: true, key: "s", preventDefault() { rawSaved += 1; } });
assert.equal(rawDirtyEditor.calls.save, 1);
assert.equal(rawSaved, 1);
assert.ok(text(rawDirtyEditor.tree).includes("有未保存的修改 · Ctrl+S 保存"));

// 辅助文本文件：纯文本编辑；Markdown 可整文件翻译；代码文件不提供翻译
const guideText = "# Guide\n\nEnglish guide.\n";
const guideEditor = renderEditor({ main: false, file: "references/guide.md", mode: "raw", metadata: null, originalMeta: null, otherFields: [], content: guideText, original: guideText });
assert.equal(fileButton(guideEditor, "references/guide.md").props.disabled, true);
assert.equal(fileButton(guideEditor, "references/guide.md").props.className.includes("is-active"), true);
assert.equal(actionOf(guideEditor, "mode-structured"), undefined);
assert.equal(actionOf(guideEditor, "translate-content").props.disabled, false);
actionOf(guideEditor, "translate-content").props.onClick();
same(guideEditor.calls.translates, ["content"]);
assert.ok(text(guideEditor.tree).includes("正在查看 references/guide.md 原文"));
const guideArea = guideEditor.nodes.find((node) => node.type === "textarea")!;
guideArea.props.onChange({ target: { value: guideText + "More." } });
same(guideEditor.calls.contents, [guideText + "More."]);
const scriptEditor = renderEditor({ main: false, file: "scripts/run.sh", mode: "raw", metadata: null, originalMeta: null, otherFields: [], content: "echo hi\n", original: "echo hi\n" });
assert.equal(actionOf(scriptEditor, "translate-content"), undefined);
assert.ok(text(scriptEditor.tree).includes("代码与配置文件不提供整文件翻译"));

const savingEditor = renderEditor({ mode: "raw", content: rawDirty, saving: true });
assert.equal(savingEditor.nodes.find((node) => node.type === "textarea")!.props.disabled, true);
assert.equal(actionOf(savingEditor, "save").props.disabled, true);
assert.equal(actionOf(savingEditor, "back").props.disabled, true);
assert.ok(text(savingEditor.tree).includes("正在保存…"));
assert.ok(text(savingEditor.tree).includes("正在写入文件…"));

const loadingEditor = renderEditor({ loading: true, content: "", original: "" });
assert.equal(loadingEditor.nodes.some((node) => node.type === "textarea"), false);
assert.ok(text(loadingEditor.tree).includes("正在打开技能文件"));
assert.equal(actionOf(loadingEditor, "save").props.disabled, true);
actionOf(loadingEditor, "back").props.onClick();
assert.equal(loadingEditor.calls.back, 1);

const errorEditor = renderEditor({ loading: false, loadError: "没有权限读取这个技能文件，请检查文件权限。", content: "", original: "" });
assert.equal(errorEditor.nodes.some((node) => node.type === "textarea"), false);
assert.ok(text(errorEditor.tree).includes("没有权限读取这个技能文件"));
actionOf(errorEditor, "retry").props.onClick();
assert.equal(errorEditor.calls.retry, 1);

const failedEditor = renderEditor({ mode: "raw", content: rawDirty, saveError: "文件已被其他程序修改，本次没有保存。" });
const alert = failedEditor.nodes.find((node) => String(node.props.className || "").includes("skh-editor-alert"));
assert.ok(alert);
assert.ok(text(alert!).includes("文件已被其他程序修改"));
assert.equal(failedEditor.nodes.find((node) => node.type === "textarea")!.props.value, rawDirty);

const confirmEditor = renderEditor({ metadata: changedMeta, confirmLeave: true });
assert.ok(text(confirmEditor.tree).includes("有未保存的修改，放弃后会恢复为磁盘上的内容"));
actionOf(confirmEditor, "continue").props.onClick();
actionOf(confirmEditor, "discard").props.onClick();
assert.equal(confirmEditor.calls.continue, 1);
assert.equal(confirmEditor.calls.discard, 1);
const switchConfirm = renderEditor({ metadata: changedMeta, confirmSwitchFile: "references/guide.md" });
assert.ok(text(switchConfirm.tree).includes("切换到「references/guide.md」后会丢失"));
assert.equal(text(actionOf(switchConfirm, "discard")), "放弃并切换");

assert.equal(editorDirty(baseSession), false);
assert.equal(editorDirty({ ...baseSession, mode: "raw", content: rawDirty }), true);
assert.equal(editorDirty({ ...baseSession, metadata: changedMeta }), true);
assert.equal(editorDirty({ ...baseSession, metadata: { ...baseMeta, modelInvocable: false } }), true);
assert.equal(editorDirty({ ...baseSession, metadata: changedMeta, loading: true }), false);
assert.equal(editorDirty({ ...baseSession, metadata: changedMeta, saving: true }), false);
assert.equal(editorDirty({ ...baseSession, metadata: changedMeta, loadError: "读取失败" }), false);
assert.equal(editorDirty({ ...baseSession, main: false, file: "references/guide.md", mode: "raw", metadata: null, originalMeta: null, content: rawDirty }), true);
assert.equal(editorDirty(null), false);

assert.equal(Object.keys(examples).length, 53);
assert.equal("td-bro" in examples || "td-reflect" in examples || "td-tdd" in examples || "td-teach" in examples, false);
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

// 用量变化参与默认排序：插入后必须重新拉取目录，避免界面仍按旧顺序显示、下一次上移带着旧邻居把技能换到别处。
const fetched: Array<{ url: string; method: string; body: string }> = [];
const freshCatalog = { ...mockCatalog, skills: mockCatalog.skills.map((skill: any) => skill.name === "td-architect" ? { ...skill, usageCount: 3 } : skill) };
const respond = (value: unknown) => ({ ok: true, json: async () => ({ ok: true, value }) });
sandbox.fetch = async (url: string, init: any) => {
  fetched.push({ url, method: init && init.method ? init.method : "GET", body: init && init.body ? String(init.body) : "" });
  if (url.endsWith("/usage/bump")) return respond({ count: 3, lastUsedAt: "2026-12-31T03:27:25.000Z" });
  if (url.includes("/catalog")) return respond(freshCatalog);
  throw new Error("unexpected fetch " + url);
};
G.catalog = mockCatalog;
G.cwd = "D:\\demo-project";
G.picker = true;
G.draft = "你好";
G.composerActions = {
  captureInsertion() { return { draftRev: 1, start: 2, end: 2 }; },
  insertText() { return true; },
  setDraft() {},
};
chooseSkill(mockCatalog.skills.find((skill: any) => skill.name === "td-architect")!);
await new Promise((resolve) => setTimeout(resolve, 20));
same(fetched.map((item) => [item.method, item.url]), [
  ["POST", "/_dsh/dsh-skill-hub/usage/bump"],
  ["GET", "/_dsh/dsh-skill-hub/catalog?cwd=D%3A%5Cdemo-project"],
]);
assert.match(fetched[0]!.body, /"name":"td-architect"/);
assert.equal(G.catalog, freshCatalog);
assert.equal(G.picker, false);
assert.equal(G.catalog.skills.find((skill: any) => skill.name === "td-architect").usageCount, 3);
G.cwd = null;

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
console.log("CLIENT_SMOKE_OK: ordered cards, original descriptions, inline edit/category/move/remove/restore controls, read-only edit entry, hidden view, busy and boundary states, editor loading/dirty/saving/conflict/discard states, file tree, structured description/whenToUse/invocation/body editing, per-field and companion-file translation entries, structured validation, raw mode, switch-file confirmation, Ctrl+S, native insertion, usage-bump catalog refresh, idempotent command merge, whole-draft fallback, two slots");
