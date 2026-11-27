"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold">Une erreur est survenue</h1>
      <p className="max-w-md text-muted">
        Les données n&apos;ont pas pu être chargées. Vérifiez votre connexion,
        puis réessayez.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full bg-accent px-6 py-3 font-medium text-background transition-colors hover:bg-accent-hover"
      >
        Réessayer
      </button>
    </main>
  );
}
