import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent">
        Produit
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">
        Produit introuvable
      </h1>
      <p className="max-w-md text-sm text-muted">
        Ce produit n&apos;existe plus ou n&apos;est pas disponible.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
      >
        Retour à la boutique
      </Link>
    </main>
  );
}
