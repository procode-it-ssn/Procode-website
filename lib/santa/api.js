// Client for the Procode Santa auth backend (a separate service, not in this repo).
//
// Uses NEXT_PUBLIC_SANTA_API_URL rather than the backend docs' NEXT_PUBLIC_API_URL:
// that name is already taken by config/axios.js, which points it at this site's own /api.
//
// Bearer tokens, not cookies — never send `credentials: "include"`; the backend's CORS rejects it.

// Public backend address, used when NEXT_PUBLIC_SANTA_API_URL isn't set (e.g. Vercel
// previews, where the env vars can't be edited). Browsers see this URL anyway.
const DEFAULT_API_URL = "https://procode-santa.pranav-krishna.dev";

// Trailing slash stripped so `${API_URL}${path}` never produces "//signup".
const API_URL = (process.env.NEXT_PUBLIC_SANTA_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(status, message, { retryAfter, body } = {}) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
    this.body = body;
  }

  // 422 field errors: [{ loc: ["body", "phone"], msg: "Value error, ..." }] → { phone: "..." }
  get fieldErrors() {
    const detail = this.body?.detail;
    if (!Array.isArray(detail)) return {};

    return Object.fromEntries(
      detail.map((e) => [e.loc?.[e.loc.length - 1], String(e.msg).replace(/^Value error, /, "")])
    );
  }
}

export async function postJson(path, body, token) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // `detail` is a string for most errors and an array for field errors.
    const detail = data?.detail;
    const message = Array.isArray(detail)
      ? detail.map((e) => e.msg).join(", ")
      : detail ?? "Something went wrong";
    const retryAfter = Number(res.headers.get("Retry-After")) || undefined;

    throw new ApiError(res.status, message, { retryAfter, body: data });
  }

  return data;
}
