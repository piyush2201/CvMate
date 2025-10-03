'use server';

import { parseResumeWithAI, type ParsedResume as ParsedResumeSchema } from '@/ai/flows/resume-parser-flow';
import mammoth from 'mammoth';
import pdf from 'pdf-parse';

type ResumeFileInput = {
    dataUri: string;
    mimeType: string;
};

type ResumeInput = { resumeText: string } | { resumeFile: ResumeFileInput };

async function getResumeText(input: ResumeInput): Promise<string> {
    if ('resumeText' in input) {
        return input.resumeText;
    }

    const { dataUri, mimeType } = input.resumeFile;
    const base64Data = dataUri.split(',')[1];
    const buffer = Buffer.from(base64Data, 'base64');

    if (mimeType === 'application/pdf') {
        const data = await pdf(buffer);
        return data.text;
    }

    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const { value } = await mammoth.extractRawText({ buffer });
        return value;
    }
    
    // For text and markdown, no special processing is needed for the AI,
    // but we need to decode it from the data URI.
    if (mimeType.startsWith('text/')) {
        return buffer.toString('utf8');
    }

    // For images, we will pass the data URI directly to the multimodal AI
    if (mimeType.startsWith('image/')) {
        return dataUri;
    }

    throw new Error(`Unsupported file type: ${mimeType}`);
}


function toMarkdown(parsed: ParsedResumeSchema): string {
    let markdown = `${parsed.name}\n`;
    if (parsed.contactInfo) {
        markdown += `${parsed.contactInfo.join(' | ')}\n\n`;
    }

    parsed.sections.forEach(section => {
        markdown += `## ${section.title}\n`;
        if (section.items) {
            section.items.forEach(item => {
                if(typeof item === 'string') {
                    markdown += `${item}\n`;
                } else {
                    if (item.title) {
                        markdown += `### ${item.title}`;
                        if (item.dateRange) {
                            markdown += ` | ${item.dateRange}`;
                        }
                        markdown += '\n';
                    }
                    if (item.subtitle) {
                        markdown += `#### ${item.subtitle}\n`;
                    }
                    if (item.points) {
                        item.points.forEach(point => {
                            markdown += `* ${point}\n`;
                        });
                    }
                }
            });
        }
        markdown += '\n';
    });

    return markdown.trim();
}

// This function will now call the AI flow and then format the result
export async function parseResumeAndConvertToMarkdown(input: ResumeInput): Promise<string> {
    try {
        const resumeContent = await getResumeText(input);

        // If it's an image, the content is the data URI.
        const isImage = 'resumeFile' in input && input.resumeFile.mimeType.startsWith('image/');
        
        const parsed = await parseResumeWithAI({
            resumeText: isImage ? undefined : resumeContent,
            resumeImage: isImage ? resumeContent : undefined,
        });
        return toMarkdown(parsed);
    } catch(e) {
        console.error("Failed to parse with AI", e);
        // Fallback to a simpler title extraction if AI fails
        return 'Could not parse resume.';
    }
}
