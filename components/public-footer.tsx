import { MessageCircle } from "lucide-react";

import { buildWhatsAppUrl } from "@/lib/contact";
import type { PublicStoreSettings } from "@/lib/types";

export function PublicFooter({
  settings,
}: {
  settings: PublicStoreSettings | null;
}) {
  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_number);
  const storeName = settings?.store_name ?? "Boutique Électroménager";

  return (
    <footer className="border-t border-border-soft bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-medium text-foreground">{storeName}</p>

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-whatsapp transition-opacity hover:opacity-80"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Commander sur WhatsApp
          </a>
        ) : (
          <span>Contact WhatsApp bientôt disponible.</span>
        )}
      </div>
    </footer>
  );
}
