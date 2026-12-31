"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { getToken, saveSession } from "@/lib/santa/session";

// The auth backend redirects here after the user confirms their emailed link:
//   /auth/complete#access_token=<jwt>&token_type=Bearer&expires_in=86400
// The fragment never reaches the server, so this has to be a client component.
export default function AuthCompletePage() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const token = params.get("access_token");
    const expiresIn = Number(params.get("expires_in"));

    if (token && expiresIn > 0) {
      saveSession(token, expiresIn);
      // Remove the token from the address bar and history.
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    // Checking storage (not just the fragment) also covers Strict Mode running this twice.
    // Either way /secret-santa shows the right state: "registered" with a token, the form without.
    // Not /login: that route is the site's existing admin sign-in.
    router.replace("/secret-santa");
    if (!getToken()) console.warn("[secret-santa] /auth/complete reached without a valid token");
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0b1120] pt-16 text-slate-200">
      <p className="flex items-center gap-2 text-sm">
        <Loader2 className="h-4 w-4 animate-spin" /> Confirming your registration…
      </p>
    </main>
  );
}
