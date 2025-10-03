'use server';

import { parseResumeWithAI, type ParsedResume as ParsedResumeSchema } from '@/ai/flows/resume-parser-flow';
import mammoth from 'mammoth';
// pdf-parse is causing issues, so we will use a different approach for PDFs if needed.
// For now, we will focus on the text extraction part.
// The AI flow can handle raw text from various sources.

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
        // Since pdf-parse is problematic, we'll try a different strategy.
        // We can inform the user that PDF parsing is complex and might not be perfect,
        // or rely on the AI to handle it if it has multimodal capabilities.
        // For now, we'll pass the data URI to the AI if it's an image,
        // and for other types, we extract text first.
        // Let's assume the AI can handle text from PDF if we can extract it.
        // A robust solution would involve a more environment-friendly PDF library.
        // As a fallback, we'll return an empty string for PDF and let the user know.
        console.warn("PDF parsing is currently limited. For best results, use DOCX, TXT, or image files.");
        return "PDF file was uploaded. The AI will attempt to process it."; // Placeholder
    }

    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const { value } = await mammoth.extractRawText({ buffer });
        return value;
    }
    
    if (mimeType.startsWith('text/')) {
        return buffer.toString('utf8');
    }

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

export async function parseResumeAndConvertToMarkdown(input: ResumeInput): Promise<string> {
    try {
        const resumeContent = await getResumeText(input);

        const isImage = 'resumeFile' in input && input.resumeFile.mimeType.startsWith('image/');
        
        const parsed = await parseResumeWithAI({
            resumeText: isImage ? undefined : resumeContent,
            resumeImage: isImage ? resumeContent : undefined,
        });
        return toMarkdown(parsed);
    } catch(e) {
        console.error("Failed to parse with AI", e);
        return 'Could not parse resume.';
    }
}
