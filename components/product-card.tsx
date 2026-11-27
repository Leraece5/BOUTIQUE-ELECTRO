import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

import { buildProductWhatsAppUrl } from "@/lib/contact";
import { formatPrice } from "@/lib/format";
import type { PublicProduct } from "@/lib/types";

export function ProductCard({
  product,
  whatsappNumber,
}: {
  product: PublicProduct;
  whatsappNumber: string | null;
}) {
  const whatsappUrl = buildProductWhatsAppUrl(whatsappNumber, product);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border-soft bg-surface transition-colors hover:border-accent/60">
      <Link
        href={`/produit/${product.id}`}
        className="relative block aspect-square overflow-hidden bg-background"
      >
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <Link
          href={`/produit/${product.id}`}
          className="line-clamp-2 text-sm font-medium leading-snug transition-colors hover:text-accent sm:text-base"
        >
          {product.name}
        </Link>

        <p className="mt-auto text-sm font-semibold text-accent sm:text-base">
          {formatPrice(product.price)}
        </p>

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-whatsapp px-3 py-2 text-xs font-semibold text-background transition-opacity hover:opacity-90 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Commander
          </a>
        ) : null}
      </div>
    </article>
  );
}
