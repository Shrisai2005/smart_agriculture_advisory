'use server';

/**
 * @fileOverview Provides detailed information about a specific crop.
 *
 * - getCropDetails - A function that fetches details for a given crop.
 * - GetCropDetailsInput - The input type for the getCropDetails function.
 * - GetCropDetailsOutput - The return type for the getCropDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetCropDetailsInputSchema = z.object({
  cropName: z.string().describe('The name of the crop to get details for.'),
  language: z.string().optional().describe('The language for the response. For example: en, hi, kn.'),
});

export type GetCropDetailsInput = z.infer<typeof GetCropDetailsInputSchema>;

const GetCropDetailsOutputSchema = z.object({
  types: z.array(z.string()).describe('A list of common varieties or types of the crop.'),
  growthDuration: z.string().describe('The typical time it takes for the crop to grow from planting to harvest (e.g., "90-120 days").'),
  challenges: z.array(z.string()).describe('A list of key challenges faced when growing this crop, as key points.'),
  advantages: z.array(z.string()).describe('A list of key advantages of growing this crop, as key points.'),
  disadvantages: z.array(z.string()).describe('A list of key disadvantages of growing this crop, as key points.'),
});

export type GetCropDetailsOutput = z.infer<typeof GetCropDetailsOutputSchema>;

export async function getCropDetails(
  input: GetCropDetailsInput
): Promise<GetCropDetailsOutput> {
  return getCropDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getCropDetailsPrompt',
  input: {schema: GetCropDetailsInputSchema},
  output: {schema: GetCropDetailsOutputSchema},
  prompt: `You are an agricultural expert. For the given crop, provide detailed information covering the key points requested.

  The user's preferred language is: {{{language}}}. Please provide your entire response in this language.

  Crop Name: {{{cropName}}}
  
  Your Task:
  1.  **Types**: List a few common varieties of this crop.
  2.  **Growth Duration**: State the typical growth period from planting to harvest.
  3.  **Challenges**: List the main challenges (e.g., pests, diseases, climate sensitivity) as an array of key points.
  4.  **Advantages**: List the key benefits of growing this crop (e.g., market demand, hardiness) as an array of key points.
  5.  **Disadvantages**: List the key drawbacks (e.g., high water usage, price volatility) as an array of key points.
  
  Provide the output in the specified JSON format.
  `,
});

const getCropDetailsFlow = ai.defineFlow(
  {
    name: 'getCropDetailsFlow',
    inputSchema: GetCropDetailsInputSchema,
    outputSchema: GetCropDetailsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
