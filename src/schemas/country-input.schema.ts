import { z } from "zod";

export const CountryInputSchema = z.object({
  country: z.string().trim().min(2, "El país debe tener al menos 2 caracteres").transform((value) => value.toLowerCase())
});

export type CountryInput = z.infer<typeof CountryInputSchema>;
