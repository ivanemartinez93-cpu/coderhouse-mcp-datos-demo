import { CountryInputSchema } from "../schemas/country-input.schema.js";
import { CountryOutputSchema, type Country } from "../schemas/country-output.schema.js";

type ApiCountry = {
  names?: { common?: unknown };
  capitals?: Array<{ name?: unknown }>;
  population?: unknown;
  region?: unknown;
};

type ApiEnvelope = {
  data?: { objects?: ApiCountry[] };
  errors?: Array<{ message?: string }>;
};

export type CountryResult =
  | { ok: true; data: Country }
  | { ok: false; error: string; code: "INVALID_INPUT" | "CONFIGURATION" | "NOT_FOUND" | "HTTP" | "INVALID_RESPONSE" | "NETWORK" };

type ServiceOptions = {
  fetchImpl?: typeof fetch;
  apiKey?: string;
  baseUrl?: string;
};

export async function getCountryInfo(input: unknown, options: ServiceOptions = {}): Promise<CountryResult> {
  const parsedInput = CountryInputSchema.safeParse(input);
  if (!parsedInput.success) {
    return { ok: false, code: "INVALID_INPUT", error: parsedInput.error.issues.map((issue) => issue.message).join("; ") };
  }

  const apiKey = options.apiKey ?? process.env.REST_COUNTRIES_API_KEY;
  if (!apiKey) {
    return { ok: false, code: "CONFIGURATION", error: "Falta REST_COUNTRIES_API_KEY en el entorno." };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const baseUrl = options.baseUrl ?? "https://api.restcountries.com/countries/v5";
  const country = parsedInput.data.country;
  const url = baseUrl + "/names.common/" + encodeURIComponent(country) + "?response_fields=names.common,capitals,population,region";

  try {
    const response = await fetchImpl(url, {
      headers: { Authorization: "Bearer " + apiKey, Accept: "application/json" },
      signal: AbortSignal.timeout(10_000)
    });

    if (response.status === 404) {
      return { ok: false, code: "NOT_FOUND", error: "No se encontró el país \"" + country + "\"." };
    }
    if (!response.ok) {
      return { ok: false, code: "HTTP", error: "REST Countries respondió HTTP " + response.status + "." };
    }

    const bodyResult = await response.json() as ApiEnvelope;
    const record = bodyResult.data?.objects?.[0];
    if (!record) {
      return { ok: false, code: "NOT_FOUND", error: "No se encontró el país \"" + country + "\"." };
    }

    const normalized = CountryOutputSchema.safeParse({
      name: record.names?.common,
      capital: record.capitals?.[0]?.name,
      population: record.population,
      region: record.region
    });
    if (!normalized.success) {
      return { ok: false, code: "INVALID_RESPONSE", error: "La respuesta de REST Countries no cumple el contrato esperado." };
    }

    return { ok: true, data: normalized.data };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Error desconocido";
    return { ok: false, code: "NETWORK", error: "No se pudo consultar REST Countries: " + detail };
  }
}
