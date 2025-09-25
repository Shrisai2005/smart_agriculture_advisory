
'use server';

/**
 * @fileOverview Detects crop pests and diseases from uploaded images and provides targeted solutions.
 *
 * - detectCropPestsAndDiseases - A function that handles the pest and disease detection process.
 * - DetectCropPestsAndDiseasesInput - The input type for the detectCropPestsAndDiseases function.
 * - DetectCropPestsAndDiseasesOutput - The return type for the detectCropPestsAndDiseases function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectCropPestsAndDiseasesInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the affected crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z.string().optional().describe('The language for the response. For example: en, hi, kn.'),
});

export type DetectCropPestsAndDiseasesInput = z.infer<typeof DetectCropPestsAndDiseasesInputSchema>;

const DetectCropPestsAndDiseasesOutputSchema = z.object({
  isRelevant: z.boolean().describe('Whether the image is relevant (contains a plant with a potential issue).'),
  pestOrDisease: z.string().optional().describe('The identified pest or disease affecting the crop.'),
  diagnosis: z.string().optional().describe('A detailed diagnosis of what is wrong with the plant.'),
  solution: z.string().optional().describe('A targeted solution to mitigate the crop damage.'),
  fertiliserAndMedicine: z.array(z.object({
    name: z.string().describe('The name of the suitable fertiliser or medicine.'),
    price: z.string().describe('The estimated price of the product (e.g., "₹500 - ₹700 per kg").')
  })).optional().describe('A list of suitable fertilisers and medicines to treat the detected issue, sorted from lower to higher estimated price.'),
});

export type DetectCropPestsAndDiseasesOutput = z.infer<typeof DetectCropPestsAndDiseasesOutputSchema>;

export async function detectCropPestsAndDiseases(
  input: DetectCropPestsAndDiseasesInput
): Promise<DetectCropPestsAndDiseasesOutput> {
  return detectCropPestsAndDiseasesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectCropPestsAndDiseasesPrompt',
  input: {schema: DetectCropPestsAndDiseasesInputSchema},
  output: {schema: DetectCropPestsAndDiseasesOutputSchema},
  prompt: `You are an expert in identifying crop pests and diseases. Your first task is to determine if the provided image is relevant. A relevant image should contain a plant, leaf, or crop that shows potential signs of disease or pest infestation.

If the image is not relevant (e.g., it shows an animal, a car, a landscape without clear focus on a plant), set 'isRelevant' to false and leave all other fields empty.

If the image is relevant, set 'isRelevant' to true and proceed with the analysis. Analyze the image of the affected crop and provide a diagnosis, a targeted solution, and a list of suitable fertilisers and medicines with their estimated prices.

The user's preferred language is: {{{language}}}. If the image is relevant, please provide your entire response (pestOrDisease, diagnosis, solution, and the names in the fertiliserAndMedicine list) in this language. The price should remain in Indian Rupees (₹).

Photo: {{media url=photoDataUri}}

**Your Task:**
1.  **Check Relevance**: Is the image showing a plant/crop with a potential issue?
2.  **If Not Relevant**: Set \`isRelevant\` to \`false\`.
3.  **If Relevant**: Set \`isRelevant\` to \`true\` and fill out the following:
    -   Identify the pest or disease.
    -   Provide a detailed diagnosis.
    -   Suggest a solution to mitigate the damage.
    -   List suitable fertilisers and medicines including their estimated prices, sorted by price.
  `,
});

const detectCropPestsAndDiseasesFlow = ai.defineFlow(
  {
    name: 'detectCropPestsAndDiseasesFlow',
    inputSchema: DetectCropPestsAndDiseasesInputSchema,
    outputSchema: DetectCropPestsAndDiseasesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
