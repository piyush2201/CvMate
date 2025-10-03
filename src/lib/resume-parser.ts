'use server';

import { parseResumeWithAI, type ParsedResume as ParsedResumeSchema } from '@/ai/flows/resume-parser-flow';
import mammoth from 'mammoth';

type ResumeFileInput = {
    dataUri: string;
    mimeType: string;
};

type ResumeInput = { resumeText: string } | { resumeFile: ResumeFileInput };

function toHtml(parsed: ParsedResumeSchema): string {
    let html = `<h1>${parsed.name}</h1>`;
    if (parsed.contactInfo && parsed.contactInfo.length > 0) {
        html += `<p>${parsed.contactInfo.join(' | ')}</p>`;
    }

    parsed.sections.forEach(section => {
        html += `<h2>${section.title}</h2>`;
        if (section.items) {
            let hasList = false;
            section.items.forEach(item => {
                if(typeof item === 'string') {
                    if (item.startsWith('* ') || item.startsWith('- ')) {
                        if (!hasList) {
                            html += '<ul>';
                            hasList = true;
                        }
                        html += `<li>${item.substring(2)}</li>`;
                    } else {
                        if (hasList) {
                            html += '</ul>';
                            hasList = false;
                        }
                        html += `<p>${item}</p>`;
                    }
                } else {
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
            if (hasList) {
                html += '</ul>';
            }
        }
    });

    return html.trim();
}

async function getResumeContent(input: ResumeInput): Promise<{resumeText?: string, resumeImage?: string}> {
    if ('resumeText' in input) {
        return { resumeText: input.resumeText };
    }

    const { dataUri, mimeType } = input.resumeFile;
    const base64Data = dataUri.split(',')[1];
    const buffer = Buffer.from(base64Data, 'base64');

    if (mimeType === 'application/pdf' || mimeType.startsWith('image/')) {
        return { resumeImage: dataUri };
    }

    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const { value } = await mammoth.extractRawText({ buffer });
        return { resumeText: value };
    }
    
    if (mimeType.startsWith('text/')) {
        return { resumeText: buffer.toString('utf8') };
    }

    throw new Error(`Unsupported file type: ${mimeType}`);
}


export async function parseResumeAndConvertToMarkdown(input: ResumeInput): Promise<string> {
    try {
        const resumeContent = await getResumeContent(input);

        const parsed = await parseResumeWithAI(resumeContent);

        const html = toHtml(parsed);
        return html;

    } catch(e) {
        console.error("Failed to parse with AI", e);
        return `<h2>Error Parsing Resume</h2><p>There was an error processing your document:</p><ul><li>${e instanceof Error ? e.message : 'An unknown error occurred.'}</li></ul><p>Please try again or use a different file format.</p>`;
    }
}
