import { getCountryInfo } from "./services/countries.service.js";

const argentinaResponse = {
  data: {
    objects: [{
      names: { common: "Argentina" },
      capitals: [{ name: "Buenos Aires" }],
      population: 46_234_830,
      region: "Americas"
    }]
  }
};

function stubFetch(status: number, body: unknown): typeof fetch {
  return async () => new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

const scenarios = [
  {
    label: "País válido",
    input: { country: "  CANADA " },
    options: {}
  },
  {
    label: "País inexistente (HTTP 404)",
    input: { country: "invernalia" },
    options: { apiKey: "demo-placeholder", fetchImpl: stubFetch(404, { errors: [{ message: "Not found" }] }) }
  },
  {
    label: "Entrada inválida",
    input: { country: " " },
    options: { apiKey: "demo-placeholder", fetchImpl: stubFetch(200, argentinaResponse) }
  }
] as const;

for (const scenario of scenarios) {
  const result = await getCountryInfo(scenario.input, scenario.options);
  console.log("\n[" + scenario.label + "]");
  console.log(JSON.stringify(result, null, 2));
}
