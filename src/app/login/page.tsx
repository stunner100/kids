import { Suspense } from "react";

import { LoginClient } from "@/app/login/LoginClient";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-7" />
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
