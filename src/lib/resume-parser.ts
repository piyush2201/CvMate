'use server';

import { parseResumeWithAI, type ParsedResume as ParsedResumeSchema } from '@/ai/flows/resume-parser-flow';
import mammoth from 'mammoth';
import showdown from 'showdown';

const converter = new showdown.Converter();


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
        // We are passing the data URI for images, for PDFs let's inform the user it's experimental.
        // For now, we are relying on the multimodal capabilities of the AI for PDFs passed as images,
        // or asking user to convert to text/docx.
        console.warn("PDF parsing is passed to AI. For best results, use DOCX, TXT, or image files.");
        return dataUri; // Pass as a data URI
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
    let markdown = `# ${parsed.name}\n`;
    if (parsed.contactInfo && parsed.contactInfo.length > 0) {
        markdown += `p: ${parsed.contactInfo.join(' | ')}\n\n`;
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
        const isImageOrPdf = 'resumeFile' in input && (input.resumeFile.mimeType.startsWith('image/') || input.resumeFile.mimeType === 'application/pdf');

        const parsed = await parseResumeWithAI({
            resumeText: isImageOrPdf ? undefined : resumeContent,
            resumeImage: isImageOrPdf ? resumeContent : undefined,
        });

        const markdown = toMarkdown(parsed);
        return markdown;

    } catch(e) {
        console.error("Failed to parse with AI", e);
        // Convert the error to a markdown string to be displayed in the editor
        return `## Error Parsing Resume\n\nThere was an error processing your document: \n\n* ${e instanceof Error ? e.message : 'An unknown error occurred.'}\n\nPlease try again or use a different file format.`;
    }
}
