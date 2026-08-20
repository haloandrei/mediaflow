// Enum Types
export enum RequestStatus {
  AWAITING_APPROVAL = "AWAITING_APPROVAL",
  IN_REVISION = "IN_REVISION",
  PLANNING = "PLANNING",
  PRIORITIZED = "PRIORITIZED",
  COMPLETED = "COMPLETED"
}

export enum RequestStage {
  BRIEF = "BRIEF",
  REVIEW = "REVIEW",
  ASSIGN = "ASSIGN"
}

export enum ProjectPhaseType {
  SCRIPTING = "Scripting",
  FILMING = "Filming",
  EDITING = "Editing",
  ANIMATION = "Animation",
  REVIEW = "Review",
  PLANNING = "Planning"
}

export type OrgRole = "admin" | "associate" | "viewer";

// 1. Content Request Entity
export interface ContentRequest {
  id: string;
  organizationId: string;
  title: string;
  requesterName: string;
  requesterId: string;
  currentStage: RequestStage; // Brief -> Review -> Assign
  assignedTeam: string;
  status: RequestStatus;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

// 2. Project Progress Phase Sub-Entity
export interface ProjectPhaseProgress {
  phase: ProjectPhaseType;
  percentage: number; // 0 to 100
}

// 3. Media Project Entity
export interface MediaProject {
  id: string;
  organizationId: string;
  title: string;
  thumbnailUrl: string;
  videoUrl?: string;
  phases: ProjectPhaseProgress[]; // Supports single or multiple radial meters
  assignedTeam: string;
  dueDate: string; // ISO 8601
  lastUpdated: string; // ISO 8601
  createdAt: string;
  isPublic: boolean;
  allowedViewers?: string[];
  createdById?: string;
}

// Organization & Membership & Roles
export interface Organization {
  id: string;
  name: string;
  slug: string;
  inviteCode: string;
  defaultRole: OrgRole;
  createdAt: string;
  createdById: string;
}

export interface OrgMember {
  organizationId: string;
  userId: string;
  userEmail: string;
  userName: string;
  role: OrgRole;
  joinedAt: string;
}

export interface OrgInvite {
  id: string;
  organizationId: string;
  code: string;
  targetEmail?: string;
  role: OrgRole;
  expiresAt?: string;
  createdAt: string;
  createdBy: string;
}

export interface NotificationItem {
  id: string;
  organizationId: string;
  title: string;
  message: string;
  type: "request" | "project" | "invite" | "system";
  read: boolean;
  createdAt: string;
}

export interface SessionOrg {
  id: string;
  name: string;
  slug: string;
  role: OrgRole;
}

export interface SessionUser {
  id: string;
  email: string;
  handle: string | null;
  displayName: string;
  currentOrgId: string;
  role: OrgRole;
  organizations: SessionOrg[];
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface ContentRequestsResponse {
  data: ContentRequest[];
  total: number;
}

export interface MediaProjectsResponse {
  data: MediaProject[];
  total: number;
}
