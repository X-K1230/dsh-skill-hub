export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface SkillSeed {
  title: string;
  summary: string;
  scenario: string;
  categoryId: string;
}

export interface SkillPatch {
  title?: string;
  summary?: string;
  scenario?: string;
  categoryId?: string;
  hidden?: boolean;
}

export type TextField = "title" | "summary" | "scenario";

export interface UsageEntry {
  count: number;
  lastUsedAt: string;
}

export interface HubState {
  version: number;
  categories: SkillCategory[];
  overrides: Record<string, SkillPatch>;
  usage: Record<string, UsageEntry>;
}

export interface SkillDefaults {
  title: string;
  summary: string;
  scenario: string;
  categoryId: string;
  hidden: boolean;
}

export interface SkillView extends SkillDefaults {
  defaults: SkillDefaults;
  name: string;
  command: string;
  kind: "poteto" | "builtin" | "installed";
  source: string;
  originalSummary: string;
  userInvocable: boolean;
  modelInvocable: boolean;
  usageCount: number;
  lastUsedAt: string | null;
  customized: boolean;
  hasSeed: boolean;
}

export interface CatalogCategory extends SkillCategory {
  builtin: boolean;
  count: number;
  visibleCount: number;
}

export interface CatalogStats {
  total: number;
  visible: number;
  categories: number;
  customized: number;
  inserted: number;
}

export interface Catalog {
  categories: CatalogCategory[];
  skills: SkillView[];
  stats: CatalogStats;
  store?: { file: string; version: number };
}

export type SkillKind = SkillView["kind"];

export interface SkillTagInfo {
  id: SkillKind;
  label: string;
  color: string;
  soft: string;
}

export interface HubStateView {
  tab: "skills" | "categories";
  activeCat: string;
  activeTag: string;
  query: string;
}

export interface ComposerActions {
  captureInsertion?: () => { draftRev?: number; start?: number; end?: number };
  insertText?: (text: string, options?: { draftRev?: number; start?: number; end?: number }) => unknown;
  setDraft?: (text: string) => unknown;
}

export interface NameCount {
  name: string;
  count: number;
  lastUsedAt: string | null;
}

export interface SkillGroup {
  category: CatalogCategory;
  skills: SkillView[];
}
