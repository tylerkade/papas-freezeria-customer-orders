import { describe, expect, it } from "vitest";

import type { Customer } from "@/app/lib/definitions";
import {
  filterCustomers,
  filtersFromParams,
  normalise,
  paramsFromState,
  stepThrough,
} from "@/app/lib/filters";
import { customers } from "@/lib/data/customers";

const all: [string, Customer][] = Object.entries(customers);
const names = (entries: [string, Customer][]) => entries.map(([n]) => n);

describe("normalise", () => {
  it("ignores case, spaces, punctuation and accents", () => {
    expect(normalise("C.J. Friskins")).toBe("cjfriskins");
    expect(normalise("Boopsy & Bill")).toBe("boopsybill");
    expect(normalise("Crème Brûlée")).toBe("cremebrulee");
  });
});

describe("filterCustomers", () => {
  it("returns every customer when nothing is set", () => {
    expect(filterCustomers(all, {}, "")).toHaveLength(all.length);
  });

  it.each([
    ["cj", "C.J. Friskins"],
    ["mr bombolony", "Mr. Bombolony"],
    ["boopsy bill", "Boopsy & Bill"],
    ["CAPTAIN-cory", "Captain Cory"],
  ])("search %j finds %s", (query, expected) => {
    expect(names(filterCustomers(all, {}, query))).toEqual([expected]);
  });

  it("matches part of a name", () => {
    expect(names(filterCustomers(all, {}, "roma"))).toEqual([
      "Bruna Romano",
      "Carlo Romano",
      "Gino Romano",
    ]);
  });

  it("only returns customers matching every set filter", () => {
    const result = filterCustomers(all, { gender: "female", glasses: true }, "");
    expect(result.length).toBeGreaterThan(0);
    for (const [, c] of result) {
      expect(c.gender).toBe("female");
      expect(c.glasses).toBe(true);
    }
  });

  it("treats false as a real filter, not as unset", () => {
    const withoutHeadwear = filterCustomers(all, { headwear: false }, "");
    const withHeadwear = filterCustomers(all, { headwear: true }, "");
    expect(withoutHeadwear.every(([, c]) => !c.headwear)).toBe(true);
    expect(withoutHeadwear.length + withHeadwear.length).toBe(all.length);
  });

  it("combines search with filters", () => {
    expect(names(filterCustomers(all, { gender: "male" }, "akari"))).toEqual([]);
    expect(names(filterCustomers(all, { gender: "female" }, "akari"))).toEqual([
      "Akari",
    ]);
  });
});

describe("URL parameters", () => {
  it("reads filters from a link", () => {
    const params = new URLSearchParams("gender=female&glasses=yes&headwear=no");
    expect(filtersFromParams(params)).toEqual({
      gender: "female",
      glasses: true,
      headwear: false,
    });
  });

  it("ignores unknown values and unknown keys", () => {
    const params = new URLSearchParams("gender=nonsense&glasses=maybe&colour=red");
    expect(filtersFromParams(params)).toEqual({});
  });

  it("writes only the filters that are set, plus the search", () => {
    expect(paramsFromState({}, "")).toBe("");
    expect(
      paramsFromState({ gender: "female", glasses: true, headwear: undefined }, "ak")
    ).toBe("q=ak&gender=female&glasses=yes");
  });

  it("round-trips: a shared link restores the same filters", () => {
    const filters = {
      gender: "male",
      headwear: true,
      glasses: false,
      facial_hair: true,
      skin_colour: "dark",
    } as const;
    const restored = filtersFromParams(
      new URLSearchParams(paramsFromState(filters, "x"))
    );
    expect(restored).toEqual(filters);
  });

  it("encodes searches with special characters safely", () => {
    const query = paramsFromState({}, "boopsy & bill");
    expect(new URLSearchParams(query).get("q")).toBe("boopsy & bill");
  });
});

describe("stepThrough (pop-up Prev / Next)", () => {
  const list = ["A", "B", "C"];

  it("moves forward and back", () => {
    expect(stepThrough(list, "A", 1)).toBe("B");
    expect(stepThrough(list, "B", -1)).toBe("A");
  });

  it("wraps around at both ends", () => {
    expect(stepThrough(list, "C", 1)).toBe("A");
    expect(stepThrough(list, "A", -1)).toBe("C");
  });

  it("stays put when the current name isn't in the list", () => {
    expect(stepThrough(list, "Z", 1)).toBe("Z");
  });
});
