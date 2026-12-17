export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface SkillSeed {
  title: string;
  summary: string;
  example?: string;
  categoryId: string;
}

export interface SkillPatch {
  categoryId?: string;
  hidden?: boolean;
}

export interface UsageEntry {
  count: number;
  lastUsedAt: string;
}

export interface HubState {
  version: number;
  categories: SkillCategory[];
  overrides: Record<string, SkillPatch>;
  usage: Record<string, UsageEntry>;
  order: string[];
}

export interface SkillView {
  name: string;
  title: string;
  command: string;
  kind: "poteto" | "builtin" | "installed";
  source: string;
  summary: string;
  example: string;
  categoryId: string;
  hidden: boolean;
  userInvocable: boolean;
  modelInvocable: boolean;
  usageCount: number;
  lastUsedAt: string | null;
  customized: boolean;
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
  activeCat: string;
  activeTag: string;
  query: string;
  showHidden: boolean;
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
