'use server';
/**
 * @fileOverview A flow for generating soil parameter and crop suggestions based on soil type and location.
 *
 * - getSoilAndCropSuggestions - A function that provides suggestions for soil pH, organic matter, and suitable crops.
 * - GetSoilAndCropSuggestionsInput - The input type for the getSoilAndCropSuggestions function.
 * - GetSoilAndCropSuggestionsOutput - The return type for the getSoilAndCropSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetSoilAndCropSuggestionsInputSchema = z.object({
  soilType: z.string().describe('The type of soil on the farm.'),
  location: z.string().describe('The geographical location of the farm.'),
});
export type GetSoilAndCropSuggestionsInput = z.infer<
  typeof GetSoilAndCropSuggestionsInputSchema
>;

const GetSoilAndCropSuggestionsOutputSchema = z.object({
  soilPh: z.number().describe('A typical pH level for the given soil type.'),
  organicMatterContent: z
    .string()
    .describe(
      'A common organic matter percentage for the given soil type (e.g., "2.5%").'
    ),
  cropsDesired: z
    .string()
    .describe(
      'A comma-separated list of crops suitable for the soil and location.'
    ),
});
export type GetSoilAndCropSuggestionsOutput = z.infer<
  typeof GetSoilAndCropSuggestionsOutputSchema
>;

export async function getSoilAndCropSuggestions(
  input: GetSoilAndCropSuggestionsInput
): Promise<GetSoilAndCropSuggestionsOutput> {
  return getSoilAndCropSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getSoilAndCropSuggestionsPrompt',
  input: {schema: GetSoilAndCropSuggestionsInputSchema},
  output: {schema: GetSoilAndCropSuggestionsOutputSchema},
  prompt: `You are an agricultural expert. Based on the soil type and location, provide a typical soil pH, a common organic matter content, and a comma-separated list of 2-3 suitable crops.

Soil Type: {{{soilType}}}
Location: {{{location}}}

Provide a single, precise number for pH.
Provide the organic matter as a percentage string, like "2.5%".
Provide a simple comma-separated list of crop names for the desired crops.`,
});

const getSoilAndCropSuggestionsFlow = ai.defineFlow(
  {
    name: 'getSoilAndCropSuggestionsFlow',
    inputSchema: GetSoilAndCropSuggestionsInputSchema,
    outputSchema: GetSoilAndCropSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
