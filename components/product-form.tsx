"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import type { ActionState } from "@/app/admin/actions";
import {
  ALLOWED_IMAGE_LABEL,
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_LABEL,
} from "@/lib/image-constraints";
import type { Product } from "@/lib/types";

const fieldClassName =
  "w-full rounded-lg border border-border-soft bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-accent";

const labelClassName = "block text-sm font-medium";

type ProductFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  product?: Product;
  submitLabel: string;
};

type ImageAlert = {
  title: string;
  message: string;
};

function formatFileSize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

function getImageAlert(file: File): ImageAlert | null {
  const allowedType = ALLOWED_IMAGE_TYPES.includes(file.type);
  const allowedSize = file.size <= MAX_IMAGE_BYTES;

  if (allowedType && allowedSize) {
    return null;
  }

  const reason = allowedType
    ? "Fichier trop volumineux."
    : "Format non accepté.";

  return {
    title: "Image invalide",
    message: [
      reason,
      `Formats acceptés : ${ALLOWED_IMAGE_LABEL}.`,
      `Taille maximale : ${MAX_IMAGE_LABEL}.`,
      `Votre fichier : ${file.name} (${file.type || "type inconnu"}, ${formatFileSize(file.size)}).`,
    ].join("\n"),
  };
}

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
  const [imageAlert, setImageAlert] = useState<ImageAlert | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [imageAlert]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) {
      setPreview(product?.image_url ?? null);
      return;
    }

    const alert = getImageAlert(file);

    if (alert) {
      input.value = "";
      setPreview(product?.image_url ?? null);
      setImageAlert(alert);
      return;
    }

    setImageAlert(null);
    setPreview(URL.createObjectURL(file));
  }

  function missingImageAlert(): ImageAlert {
    return {
      title: "Veuillez ajouter une image",
      message: [
        `Formats acceptés : ${ALLOWED_IMAGE_LABEL}.`,
        `Taille maximale : ${MAX_IMAGE_LABEL}.`,
      ].join("\n"),
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (product || fileInputRef.current?.files?.length) {
      return;
    }

    event.preventDefault();
    setImageAlert(missingImageAlert());
  }

  function handleImageInvalid(event: FormEvent<HTMLInputElement>) {
    if (product) {
      return;
    }

    event.preventDefault();
    setImageAlert(missingImageAlert());
  }

  function closeImageAlert() {
    dialogRef.current?.close();
    setImageAlert(null);
  }

  function handleRetryImage() {
    closeImageAlert();
    fileInputRef.current?.click();
  }

  function handleCancel() {
    if (product) {
      return;
    }

    formRef.current?.reset();
    setPreview(null);
    setImageAlert(null);
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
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

        <div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label={
              preview
                ? "Changer l'image de couverture"
                : "Ajouter une image de couverture"
            }
            className="group flex h-32 w-32 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-border-soft bg-background transition-colors hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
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
              <span className="px-3 text-center text-xs text-muted transition-colors group-hover:text-accent">
                Ajouter image
              </span>
            )}
          </button>

          <input
            ref={fileInputRef}
            id="image"
            name="image"
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            required={!product}
            onChange={handleImageChange}
            onInvalid={handleImageInvalid}
            tabIndex={-1}
            aria-label="Image de couverture"
            className="sr-only"
          />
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

      {imageAlert ? (
        <dialog
          ref={dialogRef}
          role="alertdialog"
          aria-labelledby="image-alert-title"
          aria-describedby="image-alert-message"
          onClose={() => setImageAlert(null)}
          className="m-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border-soft bg-surface p-6 text-foreground shadow-xl [&::backdrop]:bg-black/70"
        >
          <h2 id="image-alert-title" className="text-lg font-semibold">
            {imageAlert.title}
          </h2>
          <p
            id="image-alert-message"
            className="mt-3 whitespace-pre-line text-sm text-muted"
          >
            {imageAlert.message}
          </p>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              autoFocus
              onClick={handleRetryImage}
              className="rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
            >
              Retour
            </button>
          </div>
        </dialog>
      ) : null}
    </form>
  );
}
