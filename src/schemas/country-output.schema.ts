import { z } from "zod";

export const CountryOutputSchema = z.object({
  name: z.string().trim().min(1),
  capital: z.string().trim().min(1),
  population: z.number().finite().refine((value) => value >= 0, "La población no puede ser negativa"),
  region: z.string().trim().min(1)
});

export type Country = z.infer<typeof CountryOutputSchema>;
