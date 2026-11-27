import Link from "next/link";
import type { ReactNode } from "react";

import { signOut } from "@/app/login/actions";
import { requireAdmin } from "@/lib/dal";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border-soft bg-surface">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              Administration
            </p>
            <p className="truncate text-sm text-muted">{admin.email}</p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="rounded-full border border-border-soft px-4 py-2 text-sm transition-colors hover:border-accent hover:text-accent"
            >
              Boutique
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-full border border-border-soft px-4 py-2 text-sm transition-colors hover:border-red-500 hover:text-red-400"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </div>
      </header>

      <nav className="border-b border-border-soft bg-surface">
        <div className="mx-auto flex w-full max-w-5xl gap-1 overflow-x-auto px-4 sm:px-6">
          <Link
            href="/admin"
            className="whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-sm text-muted transition-colors hover:text-foreground"
          >
            Produits
          </Link>
          <Link
            href="/admin/parametres"
            className="whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-sm text-muted transition-colors hover:text-foreground"
          >
            Paramètres
          </Link>
        </div>
      </nav>

      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </div>
    </div>
  );
}
