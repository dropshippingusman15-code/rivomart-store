import citiesData from "../../cities.json";

export interface CityOption {
  id: string;
  name: string;
  courier: string;
  raw: string;
}

export interface CitySuggestion {
  id: string;
  name: string;
}

export const parsedCities: CityOption[] = (
  citiesData as { id: string; cityName: string }[]
).map((c) => {
  const rawName = c.cityName;
  const lastHyphenIndex = rawName.lastIndexOf("-");
  let name =
    lastHyphenIndex === -1
      ? rawName
      : rawName.substring(0, lastHyphenIndex).trim();
  const courier =
    lastHyphenIndex === -1
      ? "Standard"
      : rawName.substring(lastHyphenIndex + 1).trim();

  if (name.startsWith('"') && name.endsWith('"')) {
    name = name.substring(1, name.length - 1).trim();
  }

  return { id: c.id, name, courier, raw: rawName };
});

export const citySuggestions: CitySuggestion[] = Array.from(
  parsedCities
    .reduce((cities, city) => {
      const normalizedName = city.name.trim().toLowerCase();
      if (normalizedName && !cities.has(normalizedName)) {
        cities.set(normalizedName, { id: city.id, name: city.name });
      }
      return cities;
    }, new Map<string, CitySuggestion>())
    .values()
);

export function findCityOption(city: string, courier: string | null | undefined) {
  const normalizedCity = city.trim().toLowerCase();
  const normalizedCourier = courier?.trim().toLowerCase();

  if (!normalizedCity) return null;

  if (!normalizedCourier) {
    return (
      parsedCities.find((c) => c.name.toLowerCase() === normalizedCity) ?? null
    );
  }

  return (
    parsedCities.find(
      (c) =>
        c.name.toLowerCase() === normalizedCity &&
        c.courier.toLowerCase() === normalizedCourier
    ) ?? null
  );
}
