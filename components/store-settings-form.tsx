"use client";

import { useActionState } from "react";

import { updateStoreSettings, type ActionState } from "@/app/admin/actions";
import type { StoreSettings } from "@/lib/types";

const fieldClassName =
  "w-full rounded-lg border border-border-soft bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-accent";

const labelClassName = "block text-sm font-medium";

export function StoreSettingsForm({
  settings,
}: {
  settings: StoreSettings | null;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    updateStoreSettings,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="store_name" className={labelClassName}>
          Nom de la boutique
        </label>
        <input
          id="store_name"
          name="store_name"
          type="text"
          required
          maxLength={80}
          defaultValue={settings?.store_name ?? ""}
          className={fieldClassName}
          placeholder="Ma boutique"
        />
        <p className="text-xs text-muted">
          Ce nom apparaît sur la boutique publique.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="whatsapp_number" className={labelClassName}>
          Numéro WhatsApp (obligatoire)
        </label>
        <input
          id="whatsapp_number"
          name="whatsapp_number"
          type="tel"
          required
          defaultValue={settings?.whatsapp_number ?? ""}
          className={fieldClassName}
          placeholder="+225 07 00 00 00 00"
        />
        <p className="text-xs text-muted">
          Canal de commande principal. Indiquez l&apos;indicatif pays : les
          espaces, tirets et le + sont retirés automatiquement.
        </p>
      </div>

      {state?.error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
        >
          {state.error}
        </p>
      ) : null}

      {state?.success ? (
        <p
          role="status"
          className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300"
        >
          {state.success}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-accent px-6 py-3 font-medium text-background transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
