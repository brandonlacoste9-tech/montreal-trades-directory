import type { Category, DirectoryBusiness } from "@/data/quebecTrades";

export type DirectoryFilters = {
  search: string;
  category: Category;
  region: string;
  city: string;
  service: string;
  location: string;
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function matchesTextFields(business: DirectoryBusiness, query: string) {
  const normalized = normalize(query);
  if (!normalized) return true;

  const haystack = [
    business.name,
    business.city,
    business.region,
    business.coverage.en,
    business.coverage.fr,
    business.description.en,
    business.description.fr,
    business.phone,
    business.services.en.join(" "),
    business.services.fr.join(" "),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalized);
}

export function filterBusinesses(
  businesses: DirectoryBusiness[],
  filters: DirectoryFilters,
) {
  const serviceQuery = normalize(filters.service);
  const locationQuery = normalize(filters.location);

  return businesses.filter((business) => {
    if (filters.category !== "all" && business.category !== filters.category) {
      return false;
    }

    if (filters.region !== "all" && business.region !== filters.region) {
      return false;
    }

    if (filters.city !== "all" && business.city !== filters.city) {
      return false;
    }

    if (!matchesTextFields(business, filters.search)) {
      return false;
    }

    if (serviceQuery) {
      const serviceText = `${business.services.en.join(" ")} ${business.services.fr.join(" ")}`.toLowerCase();
      if (!serviceText.includes(serviceQuery)) {
        return false;
      }
    }

    if (locationQuery) {
      const locationText = `${business.city} ${business.region} ${business.coverage.en} ${business.coverage.fr} ${business.locationQuery}`.toLowerCase();
      if (!locationText.includes(locationQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function countBusinessesByCity(businesses: DirectoryBusiness[]) {
  return businesses.reduce<Record<string, number>>((acc, business) => {
    acc[business.city] = (acc[business.city] ?? 0) + 1;
    return acc;
  }, {});
}
