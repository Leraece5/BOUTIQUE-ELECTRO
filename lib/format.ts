const priceFormatter = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
});

export function formatPrice(price: number): string {
  return `${priceFormatter.format(price)} FCFA`;
}

export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}
