import type { Metadata } from "next";
import Image from "next/image";

import { ProductCatalog } from "@/components/product-catalog";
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
  const logoUrl = settings?.logo_url ?? null;

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1">
        <header className="border-b border-border-soft bg-surface">
          <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent">
              Électroménager
            </p>
            {logoUrl ? (
              <>
                <div className="relative mt-3 h-10 w-40 sm:h-12 sm:w-48">
                  <Image
                    src={logoUrl}
                    alt={storeName}
                    fill
                    unoptimized
                    preload
                    sizes="192px"
                    className="object-contain object-left"
                  />
                </div>
                <h1 className="sr-only">{storeName}</h1>
              </>
            ) : (
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
                {storeName}
              </h1>
            )}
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
            <ProductCatalog
              products={products}
              whatsappNumber={whatsappNumber}
            />
          )}
        </section>
      </main>

      <PublicFooter settings={settings} />
    </div>
  );
}
