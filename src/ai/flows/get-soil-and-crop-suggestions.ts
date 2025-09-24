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

Use the following information as your knowledge base:

**Crops and their Optimal Soil pH Ranges:**
- Rice: 4.0 - 6.0
- Wheat: 6.0 - 7.5
- Maize (Corn): 6.0 - 7.5
- Barley: 5.0 - 6.5
- Oats: 5.0 - 7.5
- Soybean: 6.5 - 7.5
- Sugarcane: 5.5 - 8.0
- Potato: 4.8 - 5.5
- Tomato: 6.5 - 7.5
- Banana: 5.5 - 6.5
- Guava: 4.5 - 8.2
- Grapes: 5.5 - 6.5
- Cotton: 5.0 - 7.5
- Peas: 6.0 - 7.5
- Cauliflower: 5.5 - 6.5
- Carrot: 6.0 - 7.0
- Chillies: 6.5 - 7.5
- Onion: 5.5 - 6.5
- Sunflower: 6.5 - 8.5
- Groundnut: 6.0 - 6.5

**Common Soil Types and Typical pH:**
- Sandy Soil: 5.5 - 6.5 (usually acidic)
- Loamy Soil: 6.0 - 7.0 (neutral to slightly acidic)
- Clay Soil: 6.5 - 7.5 (neutral to slightly alkaline)
- Peaty Soil: 4.5 - 5.5 (acidic)
- Chalky Soil: 7.5 - 8.5 (alkaline)
- Silty Soil: 6.0 - 7.0 (neutral)

**User's Farm Data:**
Soil Type: {{{soilType}}}
Location: {{{location}}}

Based on the user's soil type, provide a typical soil pH from the provided range (e.g., for 'Loamy Soil' give a value like 6.5).
Suggest a common organic matter percentage (e.g., "2.5%").
Recommend a comma-separated list of 2-3 crops from the list that are suitable for the typical pH of the user's soil type and are commonly grown in the user's location.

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
