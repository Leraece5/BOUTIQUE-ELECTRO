export default function ProductLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="h-4 w-40 animate-pulse rounded bg-surface" />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="aspect-square animate-pulse rounded-2xl bg-surface" />

        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse rounded bg-surface" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-surface" />
          <div className="h-7 w-32 animate-pulse rounded bg-surface" />
          <div className="mt-6 h-28 w-full animate-pulse rounded bg-surface" />
          <div className="h-12 w-56 animate-pulse rounded-full bg-surface" />
        </div>
      </div>
    </div>
  );
}
