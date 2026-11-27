import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";

import { PublicFooter } from "@/components/public-footer";
import { buildProductWhatsAppUrl } from "@/lib/contact";
import { getPublicProduct, getPublicStoreSettings } from "@/lib/dal";
import { formatPrice } from "@/lib/format";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const [product, settings] = await Promise.all([
    getPublicProduct(id),
    getPublicStoreSettings(),
  ]);

  if (!product) {
    return { title: "Produit introuvable" };
  }

  const storeName = settings?.store_name ?? "Boutique Électroménager";
  const description =
    product.description.length > 160
      ? `${product.description.slice(0, 157)}…`
      : product.description;

  return {
    title: `${product.name} — ${storeName}`,
    description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const [product, settings] = await Promise.all([
    getPublicProduct(id),
    getPublicStoreSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const storeName = settings?.store_name ?? "Boutique Électroménager";
  const whatsappUrl = buildProductWhatsAppUrl(
    settings?.whatsapp_number ?? null,
    product,
  );

  return (
    <div className="flex flex-1 flex-col">
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Retour à la boutique
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-border-soft bg-surface">
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              preload
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
              {storeName}
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 text-2xl font-semibold text-accent sm:text-3xl">
              {formatPrice(product.price)}
            </p>

            <div className="mt-6 border-t border-border-soft pt-6">
              <h2 className="text-sm font-medium">Description</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">
                {product.description}
              </p>
            </div>

            <div className="mt-8">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-4 font-semibold text-background transition-opacity hover:opacity-90 sm:w-auto"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden />
                  Commander sur WhatsApp
                </a>
              ) : (
                <p className="rounded-xl border border-border-soft bg-surface px-4 py-3 text-sm text-muted">
                  Le contact WhatsApp sera bientôt disponible.
                </p>
              )}

              <p className="mt-3 text-xs text-muted">
                Vous serez redirigé vers WhatsApp avec un message prérempli.
              </p>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter settings={settings} />
    </div>
  );
}
