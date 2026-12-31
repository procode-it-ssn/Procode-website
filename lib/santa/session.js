// Stores the JWT the auth backend hands to /auth/complete. Browser-only.
//
// localStorage is readable by any script on the site. Fine for showing "you're registered";
// anything that must be protected should verify the token server-side (HS256, issuer, expiry).

const KEY = "procode_santa_session";

export function saveSession(token, expiresIn) {
  localStorage.setItem(KEY, JSON.stringify({ token, expiresAt: Date.now() + expiresIn * 1000 }));
}

export function getToken() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;

    const { token, expiresAt } = JSON.parse(raw);
    if (!token || Date.now() >= expiresAt) {
      clearSession();
      return null;
    }
    return token;
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(KEY);
}

// Decoded WITHOUT verifying the signature — for display only, never for access decisions.
export function readClaims(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}
