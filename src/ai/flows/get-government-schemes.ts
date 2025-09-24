'use server';

/**
 * @fileOverview Fetches government schemes and loans for farmers in India, with an option to filter by crop.
 *
 * - getGovernmentSchemes - A function that handles the scheme fetching process.
 * - GetGovernmentSchemesInput - The input type for the getGovernmentSchemes function.
 * - GetGovernmentSchemesOutput - The return type for the getGovernmentSchemes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetGovernmentSchemesInputSchema = z.object({
  cropName: z.string().optional().describe('The name of the crop to find relevant schemes for.'),
  language: z.string().optional().describe('The language for the response. For example: en, hi, kn.'),
});

export type GetGovernmentSchemesInput = z.infer<typeof GetGovernmentSchemesInputSchema>;

const ProgramSchema = z.object({
    name: z.string().describe('The official name of the scheme or loan.'),
    description: z.string().describe('A brief summary of the scheme, its purpose, and its benefits.'),
    eligibility: z.string().describe('A summary of the eligibility criteria for applicants.'),
    link: z.string().describe('An official government URL for more information or to apply.'),
});

const GetGovernmentSchemesOutputSchema = z.object({
  schemes: z.array(ProgramSchema).describe('A list of relevant government schemes.'),
  loans: z.array(ProgramSchema).describe('A list of relevant government loan programs.'),
});

export type GetGovernmentSchemesOutput = z.infer<typeof GetGovernmentSchemesOutputSchema>;

export async function getGovernmentSchemes(
  input: GetGovernmentSchemesInput
): Promise<GetGovernmentSchemesOutput> {
  return getGovernmentSchemesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getGovernmentSchemesPrompt',
  input: {schema: GetGovernmentSchemesInputSchema},
  output: {schema: GetGovernmentSchemesOutputSchema},
  prompt: `You are an expert on agricultural support schemes and loans offered by the Government of India. Your role is to provide farmers with clear and accurate information.

  The user's preferred language is: {{{language}}}. Please provide your entire response (names, descriptions, eligibility) in this language.

  Based on the user's query, provide a list of relevant programs. You must categorize each program as either a 'scheme' or a 'loan' and place it in the corresponding array in the output.
  
  {{#if cropName}}
  The user is specifically interested in programs related to the following crop: {{{cropName}}}. Please prioritize programs that are directly applicable to this crop. If there are no crop-specific programs, provide general ones that would still be beneficial.
  {{else}}
  Provide a list of major, high-impact agricultural schemes and loan programs available to farmers in India.
  {{/if}}
  
  For each program, provide the following details:
  - The official name.
  - A brief description of its purpose and benefits.
  - A summary of the key eligibility criteria.
  - A valid, official government URL where the user can find more information or apply.
  
  Return the information with separate lists for 'schemes' and 'loans'.
  `,
});

const getGovernmentSchemesFlow = ai.defineFlow(
  {
    name: 'getGovernmentSchemesFlow',
    inputSchema: GetGovernmentSchemesInputSchema,
    outputSchema: GetGovernmentSchemesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
