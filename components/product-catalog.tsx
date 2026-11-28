"use client";

import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Search, X } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import { normalizeText } from "@/lib/search";
import type { PublicProduct } from "@/lib/types";

type ProductCatalogProps = {
  products: PublicProduct[];
  whatsappNumber: string | null;
};

export function ProductCatalog({
  products,
  whatsappNumber,
}: ProductCatalogProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const normalizedQuery = normalizeText(query);

  const filteredProducts = useMemo(() => {
    if (!normalizedQuery) {
      return products;
    }

    return products.filter((product) => {
      return (
        normalizeText(product.name).includes(normalizedQuery) ||
        normalizeText(product.description).includes(normalizedQuery)
      );
    });
  }, [products, normalizedQuery]);

  function openSearch() {
    setIsSearchOpen(true);
  }

  function closeSearch() {
    setIsSearchOpen(false);
    setQuery("");
  }

  function clearSearch() {
    setQuery("");
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Escape") {
      return;
    }

    if (query) {
      setQuery("");
      return;
    }

    closeSearch();
  }

  const countLabel = normalizedQuery
    ? `${filteredProducts.length} résultat${filteredProducts.length > 1 ? "s" : ""}`
    : `${products.length} article${products.length > 1 ? "s" : ""}`;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h2 className="text-lg font-medium sm:text-xl">Nos produits</h2>
          <p className="text-sm text-muted">{countLabel}</p>
        </div>

        <button
          type="button"
          onClick={isSearchOpen ? closeSearch : openSearch}
          aria-label={isSearchOpen ? "Fermer la recherche" : "Rechercher un produit"}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-soft text-muted transition-colors hover:border-accent hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {isSearchOpen ? (
            <X className="h-5 w-5" aria-hidden />
          ) : (
            <Search className="h-5 w-5" aria-hidden />
          )}
        </button>
      </div>

      {isSearchOpen ? (
        <div className="mb-5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              ref={inputRef}
              autoFocus
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Rechercher un produit…"
              aria-label="Rechercher un produit"
              className="w-full rounded-full border border-border-soft bg-surface py-3 pl-11 pr-11 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent"
            />
            {query ? (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Effacer la recherche"
                className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-soft bg-surface p-10 text-center">
          <h3 className="text-lg font-medium">
            Aucun produit ne correspond à « {query.trim()} »
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Essayez un autre mot-clé ou parcourez tout le catalogue.
          </p>
          <button
            type="button"
            onClick={closeSearch}
            className="mt-5 inline-block rounded-full bg-accent px-5 py-3 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
          >
            Voir tous les produits
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              whatsappNumber={whatsappNumber}
            />
          ))}
        </div>
      )}
    </div>
  );
}
