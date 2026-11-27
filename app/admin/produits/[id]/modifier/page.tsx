import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { updateProduct } from "@/app/admin/actions";
import { ProductForm } from "@/components/product-form";
import { getAdminProduct } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Modifier un produit — Administration",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getAdminProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Modifier le produit
        </h1>
        <p className="mt-1 text-sm text-muted">{product.name}</p>
      </div>

      <div className="rounded-2xl border border-border-soft bg-surface p-6 sm:p-8">
        <ProductForm
          action={updateProduct.bind(null, product.id)}
          product={product}
          submitLabel="Enregistrer les modifications"
        />
      </div>
    </div>
  );
}
