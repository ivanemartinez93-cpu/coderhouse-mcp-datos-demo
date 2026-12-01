# Preentrega 1 — Contrato de datos del agente

Servicio TypeScript que valida el argumento recibido, consulta REST Countries, proyecta solo los campos necesarios y valida la salida antes de entregarla al agente.

## Requisitos

- Node.js 22 o superior.
- Una clave propia de REST Countries v5 para hacer consultas reales.

## Preparación

1. Copiá el archivo .env.example a .env.
2. Guardá tu clave propia como REST_COUNTRIES_API_KEY en .env.
3. Ejecutá `npm ci` y `npm run typecheck`.
4. Ejecutá `node --env-file=.env --import tsx src/demo.ts`. Si la clave ya está configurada en tu entorno, también podés ejecutar `npm run demo`.

El archivo .env está excluido del repositorio. No pegues claves en el README ni en el código.

## Contrato

- Entrada: un objeto con la propiedad country de tipo string. Se recortan espacios, se exige un mínimo de dos caracteres y se pasa a minúsculas.
- Salida: name, capital, population (número no negativo) y region.
- Todo dato externo se valida con safeParse; los errores devuelven un resultado discriminado y no lanzan una excepción sin capturar.
- La respuesta cruda no sale del servicio.

## Evidencia

La demostración realiza el caso válido contra el endpoint v5 usando la clave pública de demostración publicada en la documentación oficial. Para evitar depender de datos variables, los casos 404 e inválido usan respuestas controladas. La clave pública devuelve un ejemplo de muestra y no es una credencial personal ni usa la cuota de una cuenta. Para consultas de cualquier país, configurá tu clave propia en .env.

~~~text
[País válido]
{
  "ok": true,
  "data": {
    "name": "Canada",
    "capital": "Ottawa",
    "population": 41798407,
    "region": "Americas"
  }
}

[País inexistente (HTTP 404)]
{
  "ok": false,
  "code": "NOT_FOUND",
  "error": "No se encontró el país \"invernalia\"."
}

[Entrada inválida]
{
  "ok": false,
  "code": "INVALID_INPUT",
  "error": "El país debe tener al menos 2 caracteres"
}
~~~

## Nota de compatibilidad

El material del curso muestra una API REST Countries anterior. La implementación usa el endpoint v5 vigente y el contrato descrito en su documentación oficial. La versión antigua v1–v4 figura como obsoleta; v5 requiere una clave para consultas de cuenta. La clave pública de demo sirve solo para respuesta de muestra; no equivale a una clave personal ni valida resultados para todos los países.

## Referencias

- Documentación de Countries API: https://restcountries.com/docs/countries
- Versionado y migración: https://restcountries.com/docs/countries/api-versions
