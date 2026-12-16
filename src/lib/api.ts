"use client";

import { authClient } from "@/lib/auth-client";

/**
 * Single entry point for all Express API calls.
 *
 * - Fetches a short-lived JWT from Better Auth (`authClient.token()`),
 *   caches it in memory and refreshes it 60 s before expiry.
 * - Attaches `Authorization: Bearer <jwt>` to every authenticated request.
 * - On a 401 it refreshes the token once and retries the request.
 * - Understands the backend envelope `{ success, data, meta }`.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  meta?: PaginationMeta & Record<string, unknown>;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  errors?: unknown;

  constructor(message: string, status: number, code?: string, errors?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

let tokenCache: { token: string | null; expiresAt: number } = {
  token: null,
  expiresAt: 0,
};

/** Call after sign-out so the next request cannot reuse an old token. */
export function clearTokenCache() {
  tokenCache = { token: null, expiresAt: 0 };
}

function getTokenExpiry(token: string): number {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp * 1000 : Date.now() + 5 * 60_000;
  } catch {
    return Date.now() + 5 * 60_000;
  }
}

export async function getAuthToken(forceRefresh = false): Promise<string> {
  const now = Date.now();
  if (!forceRefresh && tokenCache.token && now < tokenCache.expiresAt - 60_000) {
    return tokenCache.token;
  }

  const result = await authClient.token();
  const token = result?.data?.token;
  if (result?.error || !token) {
    clearTokenCache();
    throw new ApiError(
      "Your session has expired. Please sign in again.",
      401,
      "TOKEN_ERROR"
    );
  }

  tokenCache = { token, expiresAt: getTokenExpiry(token) };
  return token;
}

function buildUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  /** JSON body (or FormData). Serialized automatically when not FormData. */
  body?: unknown;
  /** Attach the Bearer token. Defaults to true. */
  auth?: boolean;
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiEnvelope<T>> {
  const { body, auth = true, headers: customHeaders, ...rest } = options;
  const url = buildUrl(path);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const doRequest = async (): Promise<Response> => {
    const headers = new Headers(customHeaders);
    if (body !== undefined && !isFormData && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (auth) {
      headers.set("Authorization", `Bearer ${await getAuthToken()}`);
    }
    return fetch(url, {
      ...rest,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? (body as FormData)
            : JSON.stringify(body),
      cache: "no-store",
    });
  };

  let res = await doRequest();

  if (res.status === 401 && auth) {
    try {
      await getAuthToken(true);
      res = await doRequest();
    } catch {
      // fall through and surface the original 401 payload
    }
  }

  const payload = await parseBody(res);

  if (!res.ok) {
    const err = (payload && typeof payload === "object" ? payload : {}) as {
      message?: string;
      code?: string;
      errors?: unknown;
    };
    throw new ApiError(
      err.message ?? `Request failed with status ${res.status}`,
      res.status,
      err.code,
      err.errors
    );
  }

  return (payload ?? { success: true, data: undefined }) as ApiEnvelope<T>;
}

export function apiGet<T>(path: string, options: RequestOptions = {}) {
  return apiFetch<T>(path, { ...options, method: "GET" });
}

export function apiPost<T>(path: string, body?: unknown, options: RequestOptions = {}) {
  return apiFetch<T>(path, { ...options, method: "POST", body });
}

export function apiPatch<T>(path: string, body?: unknown, options: RequestOptions = {}) {
  return apiFetch<T>(path, { ...options, method: "PATCH", body });
}

export function apiPut<T>(path: string, body?: unknown, options: RequestOptions = {}) {
  return apiFetch<T>(path, { ...options, method: "PUT", body });
}

export function apiDelete<T>(path: string, options: RequestOptions = {}) {
  return apiFetch<T>(path, { ...options, method: "DELETE" });
}

/** Upload one image through the backend (Cloudinary). Folder: packages | menu | avatars | categories */
export function apiUploadImage<T>(
  file: File,
  folder: "packages" | "menu" | "avatars" | "categories" = "packages"
) {
  const formData = new FormData();
  formData.append("file", file);
  return apiFetch<T>(`/uploads/image?folder=${encodeURIComponent(folder)}`, {
    method: "POST",
    body: formData,
  });
}

/** Authorized blob download (e.g. the quotation PDF). */
export async function apiDownload(path: string, filename: string): Promise<void> {
  const url = buildUrl(path);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${await getAuthToken()}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const payload = await parseBody(res);
    const err = (payload && typeof payload === "object" ? payload : {}) as {
      message?: string;
      code?: string;
    };
    throw new ApiError(
      err.message ?? "Download failed. Please try again.",
      res.status,
      err.code
    );
  }

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
