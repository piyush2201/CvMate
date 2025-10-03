'use server';

/**
 * @fileOverview A flow for providing AI-driven keyword suggestions for resume optimization.
 *
 * - getAIKeywordSuggestions - A function that generates keyword suggestions based on a job description and resume.
 * - AIKeywordSuggestionsInput - The input type for the getAIKeywordSuggestions function.
 * - AIKeywordSuggestionsOutput - The return type for the getAIKeywordSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIKeywordSuggestionsInputSchema = z.object({
  jobDescription: z
    .string()
    .describe('The job description for which to optimize the resume.'),
  resumeText: z.string().describe('The text content of the resume.'),
});
export type AIKeywordSuggestionsInput = z.infer<
  typeof AIKeywordSuggestionsInputSchema
>;

const AIKeywordSuggestionsOutputSchema = z.object({
  keywordSuggestions: z
    .array(z.string())
    .describe('A list of keyword suggestions to improve the resume.'),
});
export type AIKeywordSuggestionsOutput = z.infer<
  typeof AIKeywordSuggestionsOutputSchema
>;

export async function getAIKeywordSuggestions(
  input: AIKeywordSuggestionsInput
): Promise<AIKeywordSuggestionsOutput> {
  return aiKeywordSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiKeywordSuggestionsPrompt',
  input: {schema: AIKeywordSuggestionsInputSchema},
  output: {schema: AIKeywordSuggestionsOutputSchema},
  prompt: `You are an expert resume optimizer specializing in identifying relevant keywords for job applications.

  Based on the provided job description and resume text, suggest a list of keywords that the user can incorporate into their resume to improve its chances of getting past the initial screening process (ATS).
  Ensure the keywords are relevant to the job description and not already present in the resume.
  Provide concise keyword suggestions.

  Job Description: {{{jobDescription}}}

  Resume Text: {{{resumeText}}}
  `,
});

const aiKeywordSuggestionsFlow = ai.defineFlow(
  {
    name: 'aiKeywordSuggestionsFlow',
    inputSchema: AIKeywordSuggestionsInputSchema,
    outputSchema: AIKeywordSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
