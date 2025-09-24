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
  pestOrDisease: z.string().describe('The identified pest or disease affecting the crop.'),
  diagnosis: z.string().describe('A detailed diagnosis of what is wrong with the plant.'),
  solution: z.string().describe('A targeted solution to mitigate the crop damage.'),
  fertiliserAndMedicine: z.array(z.object({
    name: z.string().describe('The name of the suitable fertiliser or medicine.'),
    price: z.string().describe('The estimated price of the product (e.g., "₹500 - ₹700 per kg").')
  })).describe('A list of suitable fertilisers and medicines to treat the detected issue, sorted from lower to higher estimated price.'),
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
  prompt: `You are an expert in identifying crop pests and diseases. Analyze the image of the affected crop and provide a diagnosis, a targeted solution, and a list of suitable fertilisers and medicines with their estimated prices.

  The user's preferred language is: {{{language}}}. Please provide your entire response (pestOrDisease, diagnosis, solution, and the names in the fertiliserAndMedicine list) in this language. The price should remain in Indian Rupees (₹).

  Photo: {{media url=photoDataUri}}
  Based on the image, identify the pest or disease affecting the crop, provide a detailed diagnosis of the issue, suggest a solution to mitigate the damage, and list suitable fertilisers and medicines including their estimated prices.
  
  Please provide the fertiliser and medicine recommendations as a JSON array of objects, where each object has a 'name' and a 'price'. The list should be sorted by estimated price from lowest to highest.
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
