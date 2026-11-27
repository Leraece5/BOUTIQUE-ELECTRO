import Image from "next/image";
import Link from "next/link";

import { DeleteProductForm } from "@/components/delete-product-form";
import { getAdminProducts } from "@/lib/dal";
import { formatDate, formatPrice } from "@/lib/format";

export default async function AdminProductsPage() {
  const products = await getAdminProducts();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Produits
          </h1>
          <p className="mt-1 text-sm text-muted">
            {products.length === 0
              ? "Aucun produit en ligne pour le moment."
              : `${products.length} produit${products.length > 1 ? "s" : ""} en ligne.`}
          </p>
        </div>

        <Link
          href="/admin/produits/nouveau"
          className="rounded-full bg-accent px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
        >
          Ajouter un produit
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-soft bg-surface p-10 text-center">
          <h2 className="text-lg font-medium">Votre catalogue est vide</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Ajoutez votre premier produit avec une photo, un prix et une
            description. Il apparaîtra immédiatement sur la boutique publique.
          </p>
          <Link
            href="/admin/produits/nouveau"
            className="mt-5 inline-block rounded-full bg-accent px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
          >
            Ajouter mon premier produit
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {products.map((product) => (
            <li
              key={product.id}
              className="flex flex-col gap-4 rounded-2xl border border-border-soft bg-surface p-4 sm:flex-row sm:items-center"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border-soft bg-background">
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{product.name}</p>
                <p className="mt-1 text-sm text-accent">
                  {formatPrice(product.price)}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Ajouté le {formatDate(product.created_at)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <Link
                  href={`/admin/produits/${product.id}/modifier`}
                  className="rounded-full border border-border-soft px-4 py-2 text-sm transition-colors hover:border-accent hover:text-accent"
                >
                  Modifier
                </Link>
                <DeleteProductForm id={product.id} name={product.name} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
