'use server';

/**
 * @fileOverview A flow for generating soil health and nutrient management recommendations based on user input.
 *
 * - generateSoilRecommendations - A function that handles the soil recommendation generation process.
 * - GenerateSoilRecommendationsInput - The input type for the generateSoilRecommendations function.
 * - GenerateSoilRecommendationsOutput - The return type for the generateSoilRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSoilRecommendationsInputSchema = z.object({
  soilType: z.string().describe('The type of soil on the farm.'),
  soilPh: z.number().describe('The pH level of the soil.'),
  nitrogen: z.number().describe('The Nitrogen (N) content of the soil in kg/ha.'),
  phosphorus: z.number().describe('The Phosphorus (P) content of the soil in kg/ha.'),
  potassium: z.number().describe('The Potassium (K) content of the soil in kg/ha.'),
  previousCrop: z.string().describe('The most recent crop grown on the land.'),
  location: z.string().describe('The geographical location of the farm.'),
  cropsDesired: z
    .string()
    .describe('The crops that the farmer wants to grow.'),
  language: z.string().optional().describe('The language for the response. For example: en, hi, kn.'),
});

export type GenerateSoilRecommendationsInput = z.infer<
  typeof GenerateSoilRecommendationsInputSchema
>;

const CurrentConditionsSchema = z.object({
    parameter: z.string().describe("The name of the soil parameter (e.g., 'Soil pH', 'Nitrogen (N)')."),
    value: z.string().describe("The current value of the parameter."),
    status: z.string().describe("A brief analysis of the parameter's status (e.g., 'Optimal', 'Slightly Acidic', 'Low').")
});

const GenerateSoilRecommendationsOutputSchema = z.object({
  currentConditions: z.array(CurrentConditionsSchema).describe("An analysis of the current soil conditions provided by the user."),
  recommendations: z
    .string()
    .describe(
      'AI-generated recommendations for soil health and nutrient management, formatted in Markdown.'
    ),
});

export type GenerateSoilRecommendationsOutput = z.infer<
  typeof GenerateSoilRecommendationsOutputSchema
>;

export async function generateSoilRecommendations(
  input: GenerateSoilRecommendationsInput
): Promise<GenerateSoilRecommendationsOutput> {
  return generateSoilRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSoilRecommendationsPrompt',
  input: {schema: GenerateSoilRecommendationsInputSchema},
  output: {schema: GenerateSoilRecommendationsOutputSchema},
  prompt: `You are an expert agricultural advisor. Based on the following soil conditions and farmer's intentions, provide a structured analysis and detailed recommendations for improving soil health and nutrient management to optimize crop yields.

The user's preferred language is: {{{language}}}. Please provide your entire response (the 'parameter' and 'status' fields in 'currentConditions', and the entire 'recommendations' string) in this language. Numerical values should remain as-is.

Use the following information as your knowledge base for optimal crop conditions:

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

**General NPK Levels (kg/ha):**
- Nitrogen (N): Low (<280), Medium (280-560), High (>560)
- Phosphorus (P): Low (<10), Medium (10-25), High (>25)
- Potassium (K): Low (<110), Medium (110-280), High (>280)

**Common Soil Types and Typical pH:**
- Sandy Soil: 5.5 - 6.5 (usually acidic)
- Loamy Soil: 6.0 - 7.0 (neutral to slightly acidic)
- Clay Soil: 6.5 - 7.5 (neutral to slightly alkaline)
- Peaty Soil: 4.5 - 5.5 (acidic)
- Chalky Soil: 7.5 - 8.5 (alkaline)
- Silty Soil: 6.0 - 7.0 (neutral)

**User's Farm Data:**
Soil Type: {{{soilType}}}
Soil pH: {{{soilPh}}}
Nitrogen (N): {{{nitrogen}}} kg/ha
Phosphorus (P): {{{phosphorus}}} kg/ha
Potassium (K): {{{potassium}}} kg/ha
Previous Crop: {{{previousCrop}}}
Location: {{{location}}}
Crops Desired: {{{cropsDesired}}}

**Your Task:**

1.  **Analyze Current Conditions**: First, create a summary of the user's provided data for the 'currentConditions' field. For each parameter (Soil Type, Soil pH, N, P, K etc.), provide its value and a brief 'status' analysis (e.g., 'Optimal', 'Low', 'Slightly Acidic'). Use the general NPK levels as a guide for status. Translate the parameter names and status into the user's language.

2.  **Generate Recommendations**: Then, for the 'recommendations' field, provide detailed recommendations as a Markdown string in the user's language. This should include:
    *   An overall summary of the soil's state.
    *   Specific advice on amending the soil pH if it is outside the optimal range for the desired crops (e.g., using lime to raise pH or sulfur to lower it).
    *   Recommendations for improving nutrient content, including specific NPK adjustments.
    *   Crop-specific advice.

Provide practical and actionable advice for the farmer in well-structured markdown format for the 'recommendations' section.`,
});

const generateSoilRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateSoilRecommendationsFlow',
    inputSchema: GenerateSoilRecommendationsInputSchema,
    outputSchema: GenerateSoilRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
