"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import type { ActionState } from "@/app/admin/actions";
import type { Product } from "@/lib/types";

const fieldClassName =
  "w-full rounded-lg border border-border-soft bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-accent";

const labelClassName = "block text-sm font-medium";

type ProductFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  product?: Product;
  submitLabel: string;
};

export function ProductForm({
  action,
  product,
  submitLabel,
}: ProductFormProps) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    undefined,
  );
  const [preview, setPreview] = useState<string | null>(
    product?.image_url ?? null,
  );
  const [previewName, setPreviewName] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setPreview(product?.image_url ?? null);
      setPreviewName(null);
      return;
    }

    setPreview(URL.createObjectURL(file));
    setPreviewName(file.name);
  }

  function handleCancel() {
    if (product) {
      return;
    }

    formRef.current?.reset();
    setPreview(null);
    setPreviewName(null);
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="name" className={labelClassName}>
          Nom du produit
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={120}
          defaultValue={product?.name ?? ""}
          className={fieldClassName}
          placeholder="Réfrigérateur combiné 300 L"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className={labelClassName}>
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          maxLength={2000}
          rows={5}
          defaultValue={product?.description ?? ""}
          className={`${fieldClassName} resize-y`}
          placeholder="État, capacité, garantie, caractéristiques principales…"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="price" className={labelClassName}>
          Prix en FCFA
        </label>
        <input
          id="price"
          name="price"
          type="number"
          required
          min={0}
          step={1}
          inputMode="numeric"
          defaultValue={product?.price ?? ""}
          className={fieldClassName}
          placeholder="150000"
        />
      </div>

      <div className="space-y-3">
        <span className={labelClassName}>Image de couverture</span>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-xl border border-border-soft bg-background">
            {preview ? (
              <Image
                src={preview}
                alt="Aperçu du produit"
                width={128}
                height={128}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="px-3 text-center text-xs text-muted">
                Aucune image
              </span>
            )}
          </div>

          <div className="space-y-2">
            <input
              id="image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required={!product}
              onChange={handleImageChange}
              className="block w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-surface file:px-4 file:py-2 file:text-sm file:font-medium file:text-foreground hover:file:bg-border-soft"
            />
            <p className="text-xs text-muted">
              JPEG, PNG ou WebP, 4 Mo maximum.
              {product
                ? " Laissez vide pour conserver l'image actuelle."
                : ""}
            </p>
            {previewName ? (
              <p className="truncate text-xs text-muted">{previewName}</p>
            ) : null}
          </div>
        </div>
      </div>

      {state?.error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
        >
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-accent px-6 py-3 font-medium text-background transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Enregistrement…" : submitLabel}
        </button>
        <Link
          href="/admin"
          onClick={handleCancel}
          className="rounded-full border border-border-soft px-6 py-3 text-sm transition-colors hover:border-accent hover:text-accent"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
