import type { ContentStatus, RoleName } from "@/types/content";

export const ROLE_RANK: Record<RoleName, number> = {
  editor: 1,
  admin: 2,
  super_admin: 3,
};

export function isRole(value: unknown): value is RoleName {
  return value === "super_admin" || value === "admin" || value === "editor";
}

export function hasRole(role: RoleName, allowed: readonly RoleName[]): boolean {
  return allowed.includes(role);
}

export const can = {
  /** Editor, Admin, Super Admin boleh membuat konten baru (editor: draft/review). */
  createContent: (role: RoleName) => ROLE_RANK[role] >= ROLE_RANK.editor,
  /** Hanya Admin & Super Admin yang boleh mempublikasikan, mengarsipkan, atau mengubah konten siapa pun. */
  manageAllContent: (role: RoleName) => ROLE_RANK[role] >= ROLE_RANK.admin,
  publish: (role: RoleName) => ROLE_RANK[role] >= ROLE_RANK.admin,
  manageStructure: (role: RoleName) => ROLE_RANK[role] >= ROLE_RANK.admin,
  manageCategories: (role: RoleName) => ROLE_RANK[role] >= ROLE_RANK.admin,
  manageAssociations: (role: RoleName) => ROLE_RANK[role] >= ROLE_RANK.admin,
  viewLogs: (role: RoleName) => ROLE_RANK[role] >= ROLE_RANK.admin,
  hardDelete: (role: RoleName) => role === "super_admin",
  manageUsers: (role: RoleName) => role === "super_admin",
  manageSettings: (role: RoleName) => role === "super_admin",
};

/** Status yang boleh dipilih oleh peran saat membuat/mengubah konten. */
export function allowedStatuses(role: RoleName): ContentStatus[] {
  return can.manageAllContent(role)
    ? ["draft", "pending_review", "published", "archived"]
    : ["draft", "pending_review"];
}

/** Editor hanya boleh mengubah kontennya sendiri yang masih draft/menunggu review. */
export function canEditOwnedContent(
  role: RoleName,
  status: ContentStatus,
  isOwner: boolean,
): boolean {
  if (can.manageAllContent(role)) return true;
  return isOwner && (status === "draft" || status === "pending_review");
}
