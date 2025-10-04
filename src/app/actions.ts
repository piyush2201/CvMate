
'use server';

import { getAIKeywordSuggestions } from '@/ai/flows/ai-keyword-suggestions';
import { getPersonalizedRecommendations } from '@/ai/flows/personalized-resume-recommendations';
import { generateResumeForRole, type GeneratedResume } from '@/ai/flows/role-based-resume-generator';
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
    const errorMessage = validatedFields.error.flatten().fieldErrors.jobDescription?.[0] 
                      || validatedFields.error.flatten().fieldErrors.resumeText?.[0] 
                      || 'Invalid input.';
    return { error: errorMessage };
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
    const errorMessage = validatedFields.error.flatten().fieldErrors.resumeText?.[0] || 'Invalid input.';
    return { error: errorMessage };
  }

  try {
    const result = await getPersonalizedRecommendations(validatedFields.data);
    return { data: result.recommendations };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get AI recommendations. Please try again.' };
  }
}


function toHtml(parsed: GeneratedResume): string {
    let html = `<h1>${parsed.name}</h1>`;
    if (parsed.contactInfo && parsed.contactInfo.length > 0) {
        html += `<p>${parsed.contactInfo.join(' | ')}</p>`;
    }

    parsed.sections.forEach(section => {
        html += `<h2>${section.title}</h2>`;
        if (!section.items) return;

        // Handle skills section as a special case to ensure it's always a list
        if (section.title.toLowerCase().includes('skills')) {
            html += '<ul>';
            section.items.forEach(item => {
                let skillText = '';
                if (typeof item === 'string') {
                    skillText = item.trim();
                    // Remove leading bullet characters if they exist
                    if (skillText.startsWith('* ') || skillText.startsWith('- ')) {
                        skillText = skillText.substring(2);
                    }
                } else if (item.title) {
                    // This is a fallback for unexpectedly structured skills
                    skillText = item.title;
                }
                if (skillText) {
                    html += `<li>${skillText}</li>`;
                }
            });
            html += '</ul>';
        } else {
            // Existing logic for all other sections
            let hasList = false;
            section.items.forEach(item => {
                if(typeof item === 'string') {
                    // Check if it's a list item
                    if (item.trim().startsWith('* ') || item.trim().startsWith('- ')) {
                        if (!hasList) {
                            html += '<ul>';
                            hasList = true;
                        }
                        html += `<li>${item.substring(item.indexOf(' ')+1)}</li>`;
                    } else { // It's a paragraph
                        if (hasList) {
                            html += '</ul>';
                            hasList = false;
                        }
                        html += `<p>${item}</p>`;
                    }
                } else { // It's a structured item (Experience, etc.)
                    if (hasList) {
                        html += '</ul>';
                        hasList = false;
                    }
                    if (item.title) {
                        html += `<h3>${item.title}`;
                        if (item.dateRange) {
                            html += ` | ${item.dateRange}`;
                        }
                        html += '</h3>';
                    }
                    if (item.subtitle) {
                        html += `<h4>${item.subtitle}</h4>`;
                    }
                    if (item.points && item.points.length > 0) {
                        html += '<ul>';
                        item.points.forEach(point => {
                            html += `<li>${point}</li>`;
                        });
                        html += '</ul>';
                    }
                }
            });
            if (hasList) { // Close any open list at the end of a section
                html += '</ul>';
            }
        }
    });

    return html.trim();
}


const generateResumeSchema = z.object({
  jobTitle: z.string().min(1, 'Job title is required.'),
});

export async function generateResumeForRoleAction(prevState: any, formData: FormData) {
    const validatedFields = generateResumeSchema.safeParse({
        jobTitle: formData.get('jobTitle'),
    });

    if (!validatedFields.success) {
      const errorMessage = validatedFields.error.flatten().fieldErrors.jobTitle?.[0] || 'Invalid input.';
      return { error: errorMessage };
    }

    try {
        const result = await generateResumeForRole(validatedFields.data);
        const html = toHtml(result);
        return { data: html };
    } catch (error) {
        console.error(error);
        return { error: 'Failed to generate AI resume. Please try again.' };
    }
}
