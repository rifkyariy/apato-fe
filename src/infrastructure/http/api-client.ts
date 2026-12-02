import 'server-only';

import type { FieldErrors } from '@/domain/auth';

const API_URL = process.env.API_URL ?? 'http://localhost:8000/api/v1';

type ApiErrorBody = {
  code?: string;
  message?: string;
  errors?: Record<string, { code: string; message: string }[]>;
  retry_after?: number;
  meta?: Record<string, unknown>;
  request_id?: string;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields: FieldErrors = {},
    public readonly requestId?: string,

    public readonly retryAfter?: number,
    public readonly meta: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export async function apiRequest<T>(
  path: string,
  init: { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown; token?: string } = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: init.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(0, 'network_error', 'Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.');
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const json = (await res.json().catch(() => ({}))) as ApiErrorBody & T;
  if (res.ok) {
    return json;
  }

  const fields: FieldErrors = {};
  for (const [key, list] of Object.entries(json.errors ?? {})) {
    if (list[0]) {
      fields[key] = list[0].message;
    }
  }
  const fallback = res.status >= 500
    ? `Terjadi gangguan di server.${json.request_id ? ` Kode: ${json.request_id}` : ''}`
    : 'Permintaan gagal. Coba lagi.';

  throw new ApiError(
    res.status,
    json.code ?? 'unknown',
    json.message ?? fallback,
    fields,
    json.request_id,
    json.retry_after,
    json.meta ?? {},
  );
}
