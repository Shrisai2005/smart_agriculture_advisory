
'use server';

/**
 * @fileOverview Provides historical and predicted market price analysis for a given crop and location, and compares prices in nearby districts.
 *
 * - getMarketPriceAnalysis - A function that handles the market analysis process.
 * - GetMarketPriceAnalysisInput - The input type for the getMarketPriceAnalysis function.
 * - GetMarketPriceAnalysisOutput - The return type for the getMarketPriceAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { format } from 'date-fns';

const GetMarketPriceAnalysisInputSchema = z.object({
  cropName: z.string().describe('The name of the crop to analyze.'),
  location: z.string().describe('The location (e.g., state or major city in India) for the market analysis.'),
  language: z.string().optional().describe('The language for the response. For example: en, hi, kn.'),
});

export type GetMarketPriceAnalysisInput = z.infer<typeof GetMarketPriceAnalysisInputSchema>;

const PricePointSchema = z.object({
    date: z.string().describe('The date for the price point in YYYY-MM-DD format.'),
    price: z.number().describe('The price per quintal on that date.'),
});

const NearbyMarketPriceSchema = z.object({
    district: z.string().describe('The name of the nearby district.'),
    price: z.number().describe('The current price per quintal for the crop in that district.'),
});

const GetMarketPriceAnalysisOutputSchema = z.object({
  previousPrices: z.array(PricePointSchema).describe('A list of 7 simulated daily prices for the past week.'),
  predictedPrices: z.array(PricePointSchema).describe('A list of 7 simulated daily predicted prices for the next week.'),
  nearbyMarketPrices: z.array(NearbyMarketPriceSchema).describe('A list of crop prices in nearby districts, sorted from highest to lowest price.'),
});

export type GetMarketPriceAnalysisOutput = z.infer<typeof GetMarketPriceAnalysisOutputSchema>;


export async function getMarketPriceAnalysis(
  input: GetMarketPriceAnalysisInput
): Promise<GetMarketPriceAnalysisOutput> {
  // Add today's date to the input for the prompt
  const today = format(new Date(), 'yyyy-MM-dd');
  const fullInput = { ...input, today };
  return getMarketPriceAnalysisFlow(fullInput);
}

const prompt = ai.definePrompt({
  name: 'getMarketPriceAnalysisPrompt',
  input: {schema: GetMarketPriceAnalysisInputSchema.extend({ today: z.string() })},
  output: {schema: GetMarketPriceAnalysisOutputSchema},
  prompt: `You are an expert agricultural market analyst in India. Your task is to provide a simulated market price analysis for a specific crop in a given location.

  The user's preferred language is: {{{language}}}. Please provide the 'district' names in the 'nearbyMarketPrices' list in this language. The price data should remain numerical.

  Today's date is: {{{today}}}.

  Crop: {{{cropName}}}
  Location: {{{location}}}

  **Instructions:**

  1.  **Generate Previous Prices**: Create a realistic but *simulated* list of daily prices for the past 7 days for the primary location. The dates should be in 'YYYY-MM-DD' format, ending yesterday.
  2.  **Generate Predicted Prices**: Based on the trend from the historical data and general market knowledge, create a realistic but *simulated* price forecast for the next 7 days for the primary location. The dates should be in 'YYYY-MM-DD' format, starting from today.
  3.  **Analyze Nearby Markets**: Identify 3-5 major agricultural districts near the specified location. For each district, provide a realistic *simulated* current market price for the specified crop.
  4.  **Format Nearby Market Output**: Return the list of nearby district prices in the 'nearbyMarketPrices' field. This list must be sorted with the highest price first.

  Return all data in the specified JSON format.
  `,
});

const getMarketPriceAnalysisFlow = ai.defineFlow(
  {
    name: 'getMarketPriceAnalysisFlow',
    inputSchema: GetMarketPriceAnalysisInputSchema.extend({ today: z.string() }),
    outputSchema: GetMarketPriceAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
