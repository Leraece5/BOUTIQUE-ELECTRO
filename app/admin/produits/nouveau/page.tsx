import type { Metadata } from "next";

import { createProduct } from "@/app/admin/actions";
import { ProductForm } from "@/components/product-form";

export const metadata: Metadata = {
  title: "Ajouter un produit — Administration",
};

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Ajouter un produit
        </h1>
        <p className="mt-1 text-sm text-muted">
          Renseignez les informations affichées sur la boutique publique.
        </p>
      </div>

      <div className="rounded-2xl border border-border-soft bg-surface p-6 sm:p-8">
        <ProductForm action={createProduct} submitLabel="Ajouter le produit" />
      </div>
    </div>
  );
}
