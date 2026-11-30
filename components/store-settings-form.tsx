"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { updateStoreSettings, type ActionState } from "@/app/admin/actions";
import {
  ALLOWED_IMAGE_LABEL,
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_LABEL,
} from "@/lib/image-constraints";
import type { StoreSettings } from "@/lib/types";

const fieldClassName =
  "w-full rounded-lg border border-border-soft bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-accent";

const labelClassName = "block text-sm font-medium";

function getLogoError(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `Choisissez une image ${ALLOWED_IMAGE_LABEL}.`;
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return `Le logo ne doit pas dépasser ${MAX_IMAGE_LABEL}.`;
  }

  return null;
}

function LogoField({ logoUrl }: { logoUrl: string | null }) {
  const [preview, setPreview] = useState<string | null>(logoUrl);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoAlert, setLogoAlert] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  function handleLogoChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) {
      setPreview(logoUrl);
      return;
    }

    const error = getLogoError(file);

    if (error) {
      input.value = "";
      setPreview(logoUrl);
      setLogoAlert(error);
      return;
    }

    setLogoAlert(null);
    setRemoveLogo(false);
    setPreview(URL.createObjectURL(file));
  }

  function handleRemoveLogo(checked: boolean) {
    setRemoveLogo(checked);
    setLogoAlert(null);

    if (checked) {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setPreview(null);
      return;
    }

    setPreview(logoUrl);
  }

  return (
    <div className="space-y-3">
      <span className={labelClassName}>Logo de la boutique</span>

      <div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label={preview ? "Changer le logo" : "Ajouter un logo"}
          className="group flex h-20 w-48 items-center justify-center overflow-hidden rounded-lg border border-border-soft bg-background p-2 transition-colors hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {preview ? (
            <Image
              src={preview}
              alt="Aperçu du logo"
              width={192}
              height={80}
              unoptimized
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="px-3 text-center text-xs text-muted transition-colors group-hover:text-accent">
              Ajouter un logo
            </span>
          )}
        </button>

        <input
          ref={fileInputRef}
          id="logo"
          name="logo"
          type="file"
          accept={ALLOWED_IMAGE_TYPES.join(",")}
          onChange={handleLogoChange}
          tabIndex={-1}
          aria-label="Logo de la boutique"
          className="sr-only"
        />
      </div>

      <p className="text-xs text-muted">
        Format recommandé : PNG ou WebP avec fond transparent, adapté au thème
        sombre. {MAX_IMAGE_LABEL} maximum.
      </p>

      {logoUrl ? (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="remove_logo"
            checked={removeLogo}
            onChange={(event) => handleRemoveLogo(event.target.checked)}
            className="h-4 w-4 rounded border-border-soft accent-orange-500"
          />
          Supprimer le logo actuel
        </label>
      ) : null}

      {logoAlert ? (
        <p
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
        >
          {logoAlert}
        </p>
      ) : null}
    </div>
  );
}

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

      <LogoField
        key={settings?.logo_url ?? "no-logo"}
        logoUrl={settings?.logo_url ?? null}
      />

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
