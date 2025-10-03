'use server';

/**
 * @fileOverview Provides personalized, AI-powered recommendations for improving a resume.
 *
 * - getPersonalizedRecommendations - A function that processes a resume and returns tailored improvement suggestions.
 * - PersonalizedRecommendationsInput - The input type for the getPersonalizedRecommendations function, representing the resume content.
 * - PersonalizedRecommendationsOutput - The return type for the getPersonalizedRecommendations function, containing the AI-generated recommendations.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedRecommendationsInputSchema = z.object({
  resumeText: z
    .string()    
    .describe('The full text content of the resume to be analyzed.'),
  jobDescription: z.string().optional().describe('The job description to tailor the resume to.'),
});

export type PersonalizedRecommendationsInput = z.infer<typeof PersonalizedRecommendationsInputSchema>;

const PersonalizedRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(z.string())
    .describe('An array of personalized recommendations for improving the resume.'),
});

export type PersonalizedRecommendationsOutput = z.infer<typeof PersonalizedRecommendationsOutputSchema>;

export async function getPersonalizedRecommendations(
  input: PersonalizedRecommendationsInput
): Promise<PersonalizedRecommendationsOutput> {
  return personalizedRecommendationsFlow(input);
}

const personalizedRecommendationsPrompt = ai.definePrompt({
  name: 'personalizedRecommendationsPrompt',
  input: {schema: PersonalizedRecommendationsInputSchema},
  output: {schema: PersonalizedRecommendationsOutputSchema},
  prompt: `You are an expert resume advisor. Analyze the provided resume and provide personalized recommendations to improve its content, structure, and formatting.

Resume Text: {{{resumeText}}}

{{~#if jobDescription~}}
Job Description: {{{jobDescription}}}
{{~/if~}}

Focus on suggesting actionable improvements related to:
- Highlighting relevant skills and experience.
- Optimizing the resume structure for readability.
- Ensuring clear and concise language.
- Tailoring the resume to match the job description, if provided.

Return the recommendations as a numbered list.
`,
});

const personalizedRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedRecommendationsFlow',
    inputSchema: PersonalizedRecommendationsInputSchema,
    outputSchema: PersonalizedRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await personalizedRecommendationsPrompt(input);
    return output!;
  }
);
