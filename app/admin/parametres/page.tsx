import type { Metadata } from "next";
import Link from "next/link";

import { StoreSettingsForm } from "@/components/store-settings-form";
import { getAdminStoreSettings } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Paramètres — Administration",
};

export default async function StoreSettingsPage() {
  const settings = await getAdminStoreSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Paramètres de la boutique
        </h1>
        <p className="mt-1 text-sm text-muted">
          Ces informations sont utilisées sur la vitrine et pour les commandes
          WhatsApp.
        </p>
      </div>

      <div className="rounded-2xl border border-border-soft bg-surface p-6 sm:p-8">
        <StoreSettingsForm settings={settings} />
      </div>

      <div className="rounded-2xl border border-border-soft bg-surface p-6 sm:p-8">
        <h2 className="font-medium">Boutique publique</h2>
        <p className="mt-1 text-sm text-muted">
          Vérifiez le rendu de votre vitrine après avoir enregistré vos
          paramètres.
        </p>
        <Link
          href="/"
          className="mt-3 inline-block text-sm font-medium text-accent transition-colors hover:text-accent-hover"
        >
          Ouvrir la boutique →
        </Link>
      </div>
    </div>
  );
}
