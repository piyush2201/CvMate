'use server';

/**
 * @fileOverview An AI flow for generating a complete resume based on a job title.
 *
 * - generateResumeForRole - A function that takes a job title and returns a structured resume.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const RoleInputSchema = z.object({
  jobTitle: z.string().describe('The job title for which to generate a resume.'),
});

const ResumeItemSchema = z.object({
  title: z.string().describe('The job title, degree, or project name.'),
  dateRange: z.string().optional().describe('The date range, e.g., "Jan 2020 - Present".'),
  subtitle: z.string().optional().describe('The company, university, or a brief tagline.'),
  points: z.array(z.string()).optional().describe('A list of bullet points describing responsibilities or achievements.'),
});

const ResumeSectionSchema = z.object({
  title: z.string().describe('The title of the section, e.g., "Experience", "Education", "Skills".'),
  items: z.array(z.union([ResumeItemSchema, z.string()])).optional().describe('An array of items within the section. Can be detailed items or simple strings (for things like skills lists).'),
});

const GeneratedResumeSchema = z.object({
  name: z.string().describe('A plausible full name for a professional in the specified role.'),
  contactInfo: z.array(z.string()).optional().describe('An array of plausible contact details like email, phone, LinkedIn URL, etc.'),
  sections: z.array(ResumeSectionSchema).describe('An array of the main sections of the resume, tailored to the job title.'),
});

export type GeneratedResume = z.infer<typeof GeneratedResumeSchema>;

export async function generateResumeForRole(input: z.infer<typeof RoleInputSchema>): Promise<GeneratedResume> {
  const { output } = await resumeGeneratorPrompt(input);
  return output!;
}

const resumeGeneratorPrompt = ai.definePrompt({
  name: 'resumeGeneratorPrompt',
  input: { schema: RoleInputSchema },
  output: { schema: GeneratedResumeSchema },
  prompt: `You are an expert resume writer. Based on the provided job title, generate a complete, realistic, and professional-looking sample resume.

The resume should include the following sections, all tailored to the role of a "{{jobTitle}}":
- A plausible name and contact information.
- A "Professional Summary" section.
- A "Skills" section with relevant languages, frameworks, and tools.
- An "Experience" section with 2-3 realistic job entries, including company, role, dates, and impactful bullet points.
- A "Projects" section with 1-2 relevant personal or professional projects.
- An "Education" section with a plausible degree and university.
- A "Certifications" section with 1-2 relevant certifications for the role.

Generate content that is high-quality and typical for a candidate in this role. Make up realistic company names, project details, and accomplishments.
`,
});
