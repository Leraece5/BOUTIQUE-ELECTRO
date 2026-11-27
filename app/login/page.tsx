import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/login-form";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Connexion — Boutique Électroménager",
};

export const instant = false;

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/admin");
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent">
            Administration
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">
            Connexion
          </h1>
          <p className="mt-2 text-sm text-muted">
            Accès réservé au vendeur.
          </p>
        </div>

        <div className="rounded-2xl border border-border-soft bg-surface p-6 sm:p-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
