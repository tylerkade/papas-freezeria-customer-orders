"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import CustomerCard from "@/app/components/CustomerCard";
import OrderDialog from "@/app/components/OrderDialog";
import type { Customer, FilterKey, FilterValue } from "@/app/lib/definitions";
import {
  SEARCH_PARAM,
  filterCustomers,
  filterGroups,
  filtersFromParams,
  paramsFromState,
  type Filters,
} from "@/app/lib/filters";
import { customers } from "@/lib/data/customers";

const allCustomers: [string, Customer][] = Object.entries(customers);

/** Reads the starting filters from the URL. Must be inside <Suspense>. */
export function CustomerFinderFromUrl() {
  const searchParams = useSearchParams();
  return <CustomerFinder initialParams={searchParams} syncUrl />;
}

export default function CustomerFinder({
  initialParams,
  syncUrl = false,
}: {
  initialParams?: URLSearchParams;
  syncUrl?: boolean;
}) {
  const [filters, setFilters] = useState<Filters>(() =>
    initialParams ? filtersFromParams(initialParams) : {}
  );
  const [search, setSearch] = useState(
    () => initialParams?.get(SEARCH_PARAM) ?? ""
  );
  const [selected, setSelected] = useState<string | null>(null);
  // On phones the filter panel starts collapsed so results are visible
  // straight away. On larger screens it is always shown.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Press "/" anywhere (except while typing in a field) to jump to the search box.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (
        target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
        document.querySelector("dialog[open]")
      ) {
        return;
      }
      e.preventDefault();
      searchRef.current?.focus();
      searchRef.current?.select();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Keep the URL in step, so a refresh or shared link shows the same results.
  useEffect(() => {
    if (!syncUrl) return;
    const query = paramsFromState(filters, search);
    const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
    if (url !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", url);
    }
  }, [filters, search, syncUrl]);

  const setFilter = (key: FilterKey, value: FilterValue | undefined) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== undefined
  ).length;
  const hasActiveFilters = search !== "" || activeFilterCount > 0;

  const clearFilters = () => {
    setFilters({});
    setSearch("");
  };

  const filteredCharacters = useMemo(
    () => filterCustomers(allCustomers, filters, search),
    [filters, search]
  );

  return (
    <main className="p-4 space-y-6 max-w-6xl mx-auto min-h-screen">
      <h2 className="text-2xl font-bold mb-4 underline">Customer Filters</h2>

      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1 sm:flex-none sm:w-80">
          <input
            ref={searchRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name…"
            aria-label="Search customers by name"
            aria-keyshortcuts="/"
            className="peer w-full border rounded-lg px-3 py-2 sm:pr-10 bg-white"
          />
          {/* Keyboard hint, only on larger screens and while the box is empty. */}
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden sm:block peer-[:not(:placeholder-shown)]:hidden peer-focus:hidden rounded border border-gray-400 px-1.5 text-xs text-gray-600 font-sans"
          >
            /
          </kbd>
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-controls="filter-panel"
          className="sm:hidden shrink-0 border rounded-lg px-3 py-2 bg-[#d5e0c5] hover:brightness-95"
        >
          {filtersOpen ? "Hide filters" : "Filters"}
          {activeFilterCount > 0 && ` (${activeFilterCount})`}
        </button>
      </div>

      <div
        id="filter-panel"
        className={`${filtersOpen ? "grid" : "hidden"} sm:grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-x-3 sm:gap-x-6 gap-y-4 border rounded-xl p-3 bg-[#d5e0c5]`}
      >
        {filterGroups.map(({ key, label, options }) => (
          <fieldset key={key}>
            <legend className="font-semibold mb-2">{label}</legend>
            <div className="flex w-full sm:inline-flex sm:w-auto rounded-lg border border-[#4d6b35] overflow-hidden bg-white text-sm max-[359px]:text-xs">
              {[{ label: "Any", value: undefined }, ...options].map(
                (option) => (
                  <label
                    key={String(option.value)}
                    className="flex-1 sm:flex-none text-center cursor-pointer px-1.5 sm:px-3 py-1 border-l border-[#4d6b35] first:border-l-0 hover:bg-[#e2edd1] has-checked:bg-[#4d6b35] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-[-4px] has-focus-visible:outline-current"
                  >
                    <input
                      type="radio"
                      name={key}
                      className="sr-only"
                      checked={filters[key] === option.value}
                      onChange={() => setFilter(key, option.value)}
                    />
                    {option.label}
                  </label>
                )
              )}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between gap-2 mb-4">
          {/* aria-live: screen readers announce the new count when it changes. */}
          <h3
            aria-live="polite"
            aria-atomic="true"
            className="font-semibold text-lg max-[359px]:text-base whitespace-nowrap"
          >
            Results: {filteredCharacters.length} of {allCustomers.length}
          </h3>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 whitespace-nowrap border rounded-lg px-3 py-1 max-[359px]:px-2 max-[359px]:text-sm bg-[#d5e0c5] hover:brightness-95"
            >
              Clear filters
            </button>
          )}
        </div>
        {filteredCharacters.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-6">
            {filteredCharacters.map(([name]) => (
              <CustomerCard key={name} name={name} onSelect={setSelected} />
            ))}
          </div>
        ) : (
          <p>No customers match the selected filters.</p>
        )}
      </div>

      <OrderDialog
        name={selected}
        names={filteredCharacters.map(([name]) => name)}
        onChange={setSelected}
        onClose={() => setSelected(null)}
      />
    </main>
  );
}
