import type { ApiErrorResponse } from "@tender-copilot/shared";
import { supabase } from "../lib/supabase";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly requestId?: string;

  constructor(status: number, code: string, message: string, requestId?: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

export function getApiBaseUrl(): string {
  return API_BASE;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth = false, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!reqHeaders.has("Content-Type") && rest.body) {
    reqHeaders.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.access_token) {
      reqHeaders.set("Authorization", `Bearer ${session.access_token}`);
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: reqHeaders,
  });

  if (!res.ok) {
    let errPayload: ApiErrorResponse | null = null;
    try {
      errPayload = (await res.json()) as ApiErrorResponse;
    } catch {
      // non-JSON error
    }
    throw new ApiClientError(
      res.status,
      errPayload?.error?.code ?? "HTTP_ERROR",
      errPayload?.error?.message ?? `Request failed with status ${res.status}`,
      errPayload?.error?.requestId
    );
  }

  return (await res.json()) as T;
}
