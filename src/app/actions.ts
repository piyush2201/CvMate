// @ts-nocheck
'use server';

import { getAIKeywordSuggestions } from '@/ai/flows/ai-keyword-suggestions';
import { getPersonalizedRecommendations } from '@/ai/flows/personalized-resume-recommendations';
import { z } from 'zod';

const keywordSchema = z.object({
  resumeText: z.string().min(1, 'Resume text is required.'),
  jobDescription: z.string().min(1, 'Job description is required.'),
});

export async function getKeywords(prevState: any, formData: FormData) {
  const validatedFields = keywordSchema.safeParse({
    resumeText: formData.get('resumeText'),
    jobDescription: formData.get('jobDescription'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await getAIKeywordSuggestions(validatedFields.data);
    return { data: result.keywordSuggestions };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get AI suggestions. Please try again.' };
  }
}

const recommendationSchema = z.object({
  resumeText: z.string().min(1, 'Resume text is required.'),
  jobDescription: z.string().optional(),
});

export async function getRecommendations(prevState: any, formData: FormData) {
  const validatedFields = recommendationSchema.safeParse({
    resumeText: formData.get('resumeText'),
    jobDescription: formData.get('jobDescription'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await getPersonalizedRecommendations(validatedFields.data);
    return { data: result.recommendations };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get AI recommendations. Please try again.' };
  }
}
