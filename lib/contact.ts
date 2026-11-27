import { formatPrice } from "./format";

export function normalizeWhatsAppNumber(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const digits = value.replace(/\D/g, "");

  if (digits.length < 8 || digits.length > 15) {
    return null;
  }

  return digits;
}

export function buildWhatsAppUrl(
  whatsappNumber: string | null | undefined,
  message?: string,
): string | null {
  const number = normalizeWhatsAppNumber(whatsappNumber);

  if (!number) {
    return null;
  }

  const query = message ? `?text=${encodeURIComponent(message)}` : "";

  return `https://wa.me/${number}${query}`;
}

export function buildProductWhatsAppUrl(
  whatsappNumber: string | null | undefined,
  product: { name: string; price: number },
): string | null {
  const message = `Bonjour, je suis intéressé par le produit "${product.name}" à ${formatPrice(product.price)}. Est-il disponible ?`;

  return buildWhatsAppUrl(whatsappNumber, message);
}
