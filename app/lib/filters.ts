import type { Customer, FilterKey, FilterValue } from "@/app/lib/definitions";

// Each group's option values must match the type of its Customer field.
export type FilterGroup = {
  [K in FilterKey]: {
    key: K;
    label: string;
    options: { label: string; value: Customer[K] }[];
  };
}[FilterKey];

export type Filters = Partial<Record<FilterKey, FilterValue>>;

const yesNo = [
  { label: "Yes", value: true },
  { label: "No", value: false },
];

// Add a new filter by adding an entry here (and the matching field in the
// Customer type and lib/data/customers.ts).
export const filterGroups: FilterGroup[] = [
  {
    key: "gender",
    label: "Gender",
    options: [
      { label: "Male", value: "male" },
      { label: "Female", value: "female" },
    ],
  },
  { key: "headwear", label: "Headwear", options: yesNo },
  { key: "glasses", label: "Glasses", options: yesNo },
  { key: "facial_hair", label: "Facial Hair", options: yesNo },
  {
    key: "skin_colour",
    label: "Skin Tone",
    options: [
      { label: "Light", value: "light" },
      { label: "Dark", value: "dark" },
    ],
  },
];

// Ignore case, accents, spaces and punctuation, so "cj" finds "C.J. Friskins"
// and "mr bombolony" finds "Mr. Bombolony".
export const normalise = (text: string) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// URL format: ?q=yuko&gender=female&glasses=yes&skin_colour=dark
export const SEARCH_PARAM = "q";

export const toParam = (value: FilterValue) =>
  typeof value === "boolean" ? (value ? "yes" : "no") : value;

export function filtersFromParams(params: URLSearchParams): Filters {
  const filters: Filters = {};
  for (const { key, options } of filterGroups) {
    const raw = params.get(key);
    const match = options.find((o) => toParam(o.value) === raw);
    if (match) filters[key] = match.value;
  }
  return filters;
}

export function paramsFromState(filters: Filters, search: string): string {
  const params = new URLSearchParams();
  if (search) params.set(SEARCH_PARAM, search);
  for (const { key } of filterGroups) {
    const value = filters[key];
    if (value !== undefined) params.set(key, toParam(value));
  }
  return params.toString();
}

/** The customers matching every set filter and whose name contains the search. */
export function filterCustomers(
  entries: [string, Customer][],
  filters: Filters,
  search: string
): [string, Customer][] {
  const query = normalise(search);
  return entries.filter(
    ([name, info]) =>
      normalise(name).includes(query) &&
      filterGroups.every(
        ({ key }) => filters[key] === undefined || info[key] === filters[key]
      )
  );
}

/** The name `step` places along from `current`, wrapping around at either end. */
export function stepThrough(names: string[], current: string, step: 1 | -1) {
  const index = names.indexOf(current);
  if (index === -1 || names.length === 0) return current;
  return names[(index + step + names.length) % names.length];
}
