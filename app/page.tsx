import type { Metadata } from "next";

import { ProductCard } from "@/components/product-card";
import { PublicFooter } from "@/components/public-footer";
import { getPublicProducts, getPublicStoreSettings } from "@/lib/dal";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicStoreSettings();
  const storeName = settings?.store_name ?? "Boutique Électroménager";

  return {
    title: `${storeName} — Électroménager`,
    description:
      "Découvrez nos appareils électroménagers et commandez directement sur WhatsApp.",
  };
}

export default async function Home() {
  const [settings, products] = await Promise.all([
    getPublicStoreSettings(),
    getPublicProducts(),
  ]);

  const storeName = settings?.store_name ?? "Boutique Électroménager";
  const whatsappNumber = settings?.whatsapp_number ?? null;

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1">
        <header className="border-b border-border-soft bg-surface">
          <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent">
              Électroménager
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
              {storeName}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">
              Des appareils sélectionnés, des prix clairs et une commande
              directe avec le vendeur sur WhatsApp.
            </p>
          </div>
        </header>

        <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border-soft bg-surface p-10 text-center">
              <h2 className="text-lg font-medium">
                Aucun produit disponible pour le moment
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Le catalogue sera bientôt disponible. Revenez un peu plus tard.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5 flex items-end justify-between gap-4">
                <h2 className="text-lg font-medium sm:text-xl">Nos produits</h2>
                <p className="text-sm text-muted">
                  {products.length} article{products.length > 1 ? "s" : ""}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    whatsappNumber={whatsappNumber}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <PublicFooter settings={settings} />
    </div>
  );
}
