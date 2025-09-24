'use server';

/**
 * @fileOverview Provides historical and predicted market price analysis for a given crop and location.
 *
 * - getMarketPriceAnalysis - A function that handles the market analysis process.
 * - GetMarketPriceAnalysisInput - The input type for the getMarketPriceAnalysis function.
 * - GetMarketPriceAnalysisOutput - The return type for the getMarketPriceAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { format, subDays, addDays } from 'date-fns';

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

const GetMarketPriceAnalysisOutputSchema = z.object({
  previousPrices: z.array(PricePointSchema).describe('A list of 7 simulated daily prices for the past week.'),
  predictedPrices: z.array(PricePointSchema).describe('A list of 7 simulated daily predicted prices for the next week.'),
  analysis: z.string().describe('A detailed market analysis and advice on when to sell, in Markdown format.'),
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

  The user's preferred language is: {{{language}}}. Please provide the 'analysis' section in this language. The price data should remain numerical.

  Today's date is: {{{today}}}.

  Crop: {{{cropName}}}
  Location: {{{location}}}

  **Instructions:**

  1.  **Generate Previous Prices**: Create a realistic but *simulated* list of daily prices for the past 7 days. The prices should show plausible fluctuations based on your knowledge of Indian agricultural markets. The dates should be in 'YYYY-MM-DD' format, ending yesterday.
  2.  **Generate Predicted Prices**: Based on the trend from the historical data and general market knowledge (seasonality, demand), create a realistic but *simulated* price forecast for the next 7 days. The dates should be in 'YYYY-MM-DD' format, starting from today.
  3.  **Provide Analysis**: Write a concise market analysis based on the data you've generated. Explain the recent trend, the reason for the forecast, and provide clear advice to the farmer on whether they should consider selling now, holding, or waiting for a better price. Format this analysis in Markdown.
  
  Return the data in the specified JSON format with 'previousPrices', 'predictedPrices', and 'analysis' fields.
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
