import type {
  ApiErrorBody,
  ContentRequest,
  ContentRequestsResponse,
  MediaProject,
  MediaProjectsResponse,
  NotificationItem,
  Organization,
  OrgInvite,
  OrgMember,
  OrgRole,
  ProjectPhaseProgress,
  SessionUser
} from "./types.ts";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

let currentActiveOrgId: string = "";

export function setActiveOrgHeader(orgId: string) {
  currentActiveOrgId = orgId;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (currentActiveOrgId) {
    headers.set("x-organization-id", currentActiveOrgId);
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "include"
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errorBody = payload as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      errorBody?.error?.code ?? "REQUEST_FAILED",
      errorBody?.error?.message ?? "An error occurred while processing your request."
    );
  }

  return payload as T;
}

export const api = {
  // Session
  async getSession(): Promise<{ user: SessionUser }> {
    return request<{ user: SessionUser }>("/api/v1/session");
  },

  // Organizations
  async getOrganizations(): Promise<(Organization & { role: OrgRole; isMember: boolean })[]> {
    return request<(Organization & { role: OrgRole; isMember: boolean })[]>("/api/v1/organizations");
  },

  async createOrganization(data: { name: string; defaultRole?: OrgRole }): Promise<Organization> {
    return request<Organization>("/api/v1/organizations", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  async getOrganization(id: string): Promise<{ organization: Organization; members: OrgMember[]; invites: OrgInvite[] }> {
    return request<{ organization: Organization; members: OrgMember[]; invites: OrgInvite[] }>(`/api/v1/organizations/${id}`);
  },

  async createInvite(orgId: string, data: { role: OrgRole; targetEmail?: string }): Promise<OrgInvite> {
    return request<OrgInvite>(`/api/v1/organizations/${orgId}/invites`, {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  async joinOrganization(code: string): Promise<{ organization: Organization; role: OrgRole }> {
    return request<{ organization: Organization; role: OrgRole }>("/api/v1/organizations/join", {
      method: "POST",
      body: JSON.stringify({ code })
    });
  },

  async updateMemberRole(orgId: string, userId: string, role: OrgRole): Promise<OrgMember> {
    return request<OrgMember>(`/api/v1/organizations/${orgId}/members/${userId}/role`, {
      method: "PUT",
      body: JSON.stringify({ role })
    });
  },

  async removeMember(orgId: string, userId: string): Promise<void> {
    return request<void>(`/api/v1/organizations/${orgId}/members/${userId}`, {
      method: "DELETE"
    });
  },

  // Content Requests
  async getContentRequests(params: {
    status?: string;
    assignedTeam?: string;
    page?: number;
    limit?: number;
    organizationId?: string;
  } = {}): Promise<ContentRequestsResponse> {
    const searchParams = new URLSearchParams();
    if (params.status) searchParams.set("status", params.status);
    if (params.assignedTeam) searchParams.set("assignedTeam", params.assignedTeam);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));
    if (params.organizationId) searchParams.set("organizationId", params.organizationId);

    const query = searchParams.toString();
    return request<ContentRequestsResponse>(`/api/v1/content-requests${query ? `?${query}` : ""}`);
  },

  async createContentRequest(data: {
    title: string;
    requesterName: string;
    requesterId: string;
    currentStage: string;
    assignedTeam: string;
    status: string;
    organizationId?: string;
  }): Promise<ContentRequest> {
    return request<ContentRequest>("/api/v1/content-requests", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  async updateContentRequest(id: string, data: Partial<ContentRequest>): Promise<ContentRequest> {
    return request<ContentRequest>(`/api/v1/content-requests/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data)
    });
  },

  async deleteContentRequest(id: string): Promise<void> {
    return request<void>(`/api/v1/content-requests/${id}`, {
      method: "DELETE"
    });
  },

  // Media Projects
  async getMediaProjects(params: {
    assignedTeam?: string;
    sortBy?: string;
    order?: string;
    search?: string;
    page?: number;
    limit?: number;
    organizationId?: string;
  } = {}): Promise<MediaProjectsResponse> {
    const searchParams = new URLSearchParams();
    if (params.assignedTeam) searchParams.set("assignedTeam", params.assignedTeam);
    if (params.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params.order) searchParams.set("order", params.order);
    if (params.search) searchParams.set("search", params.search);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));
    if (params.organizationId) searchParams.set("organizationId", params.organizationId);

    const query = searchParams.toString();
    return request<MediaProjectsResponse>(`/api/v1/media-projects${query ? `?${query}` : ""}`);
  },

  async getMediaProject(id: string): Promise<MediaProject> {
    return request<MediaProject>(`/api/v1/media-projects/${id}`);
  },

  async createMediaProject(data: {
    title: string;
    thumbnailUrl: string;
    videoUrl?: string;
    phases: ProjectPhaseProgress[];
    assignedTeam: string;
    dueDate: string;
    isPublic?: boolean;
    allowedViewers?: string[];
    organizationId?: string;
  }): Promise<MediaProject> {
    return request<MediaProject>("/api/v1/media-projects", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },

  async updateMediaProject(id: string, data: {
    title: string;
    thumbnailUrl: string;
    videoUrl?: string;
    phases: ProjectPhaseProgress[];
    assignedTeam: string;
    dueDate: string;
    isPublic?: boolean;
    allowedViewers?: string[];
  }): Promise<MediaProject> {
    return request<MediaProject>(`/api/v1/media-projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data)
    });
  },

  async updateProjectProgress(id: string, phases: ProjectPhaseProgress[]): Promise<MediaProject> {
    return request<MediaProject>(`/api/v1/media-projects/${id}/progress`, {
      method: "PATCH",
      body: JSON.stringify({ phases })
    });
  },

  async deleteMediaProject(id: string): Promise<void> {
    return request<void>(`/api/v1/media-projects/${id}`, {
      method: "DELETE"
    });
  },

  // Notifications
  async getNotifications(): Promise<NotificationItem[]> {
    return request<NotificationItem[]>("/api/v1/notifications");
  },

  async markNotificationRead(id: string): Promise<void> {
    return request<void>(`/api/v1/notifications/${id}/read`, {
      method: "PATCH"
    });
  },

  async clearNotifications(): Promise<void> {
    return request<void>("/api/v1/notifications/clear", {
      method: "POST"
    });
  }
};
