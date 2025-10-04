'use server';

/**
 * @fileOverview An AI flow for parsing raw resume text or an image into a structured format.
 *
 * - parseResumeWithAI - A function that takes unstructured resume content and returns a structured object.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ResumeParserInputSchema = z.object({
  resumeText: z.string().optional().describe('The text content of the resume.'),
  resumeImage: z.string().optional().describe("A photo of the resume, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'.")
}).refine(data => data.resumeText || data.resumeImage, {
  message: "Either resumeText or resumeImage must be provided.",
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

const ParsedResumeSchema = z.object({
  name: z.string().describe('The full name of the person.'),
  contactInfo: z.array(z.string()).optional().describe('An array of contact details like email, phone, LinkedIn URL, etc.'),
  sections: z.array(ResumeSectionSchema).describe('An array of the main sections of the resume.'),
});

// We need to provide a type for the server action to use.
export type ParsedResume = z.infer<typeof ParsedResumeSchema>;


export async function parseResumeWithAI(input: z.infer<typeof ResumeParserInputSchema>): Promise<ParsedResume> {
  return resumeParserFlow(input);
}

const resumeParserPrompt = ai.definePrompt({
  name: 'resumeParserPrompt',
  input: { schema: ResumeParserInputSchema },
  output: { schema: ParsedResumeSchema },
  prompt: `You are an expert resume parser. Analyze the following resume content and convert it into a structured JSON object.

- Extract the person's full name.
- Extract all contact information into a list of strings (email, phone, LinkedIn, location, etc.).
- Identify all sections of the resume (e.g., Summary, Experience, Education, Skills, Projects, Certifications).
- For each section, extract the items.
- For Experience, Education and Certifications sections, each item should have a title, subtitle (company/university), and date range.
- For sections like Skills, you can extract the content as an array of strings under the 'items' key.
- For a Professional Summary, extract the paragraph(s) as a string item.

Resume Content to Parse:
{{~#if resumeText~}}
{{{resumeText}}}
{{~/if~}}
{{~#if resumeImage~}}
{{media url=resumeImage}}
{{~/if~}}
`,
});

const resumeParserFlow = ai.defineFlow(
  {
    name: 'resumeParserFlow',
    inputSchema: ResumeParserInputSchema,
    outputSchema: ParsedResumeSchema,
  },
  async (input) => {
    const { output } = await resumeParserPrompt(input);
    return output!;
  }
);
