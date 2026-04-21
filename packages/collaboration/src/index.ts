import { ProjectMember, WorkspaceInvitation, Comment, ActivityFeedItem } from "@builder/shared-types";

export type Permission =
  | "project:read"
  | "project:write"
  | "project:delete"
  | "file:read"
  | "file:write"
  | "file:delete"
  | "deploy:trigger"
  | "member:invite"
  | "member:manage"
  | "billing:manage";

const ROLE_PERMISSIONS: Record<ProjectMember["role"], Permission[]> = {
  owner: [
    "project:read", "project:write", "project:delete",
    "file:read", "file:write", "file:delete",
    "deploy:trigger", "member:invite", "member:manage", "billing:manage",
  ],
  admin: [
    "project:read", "project:write",
    "file:read", "file:write", "file:delete",
    "deploy:trigger", "member:invite", "member:manage",
  ],
  editor: [
    "project:read", "project:write",
    "file:read", "file:write", "deploy:trigger",
  ],
  viewer: ["project:read", "file:read"],
};

export class PermissionEngine {
  static hasPermission(member: ProjectMember, permission: Permission): boolean {
    return ROLE_PERMISSIONS[member.role].includes(permission);
  }

  static canInvite(member: ProjectMember): boolean {
    return this.hasPermission(member, "member:invite");
  }

  static canModifyFile(member: ProjectMember): boolean {
    return this.hasPermission(member, "file:write");
  }
}

export { ProjectMember, WorkspaceInvitation, Comment, ActivityFeedItem };
