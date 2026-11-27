"use client";

import { useActionState } from "react";

import { deleteProduct, type ActionState } from "@/app/admin/actions";

type DeleteProductFormProps = {
  id: string;
  name: string;
};

export function DeleteProductForm({ id, name }: DeleteProductFormProps) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    deleteProduct,
    undefined,
  );

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Supprimer « ${name} » ? Cette action est irréversible.`,
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
      className="space-y-1"
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-border-soft px-4 py-2 text-sm transition-colors hover:border-red-500 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Suppression…" : "Supprimer"}
      </button>
      {state?.error ? (
        <p role="alert" className="max-w-40 text-xs text-red-300">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
