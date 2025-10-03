'use server';

import { parseResumeWithAI, type ParsedResumeActionSchema } from '@/ai/flows/resume-parser-flow';

function toMarkdown(parsed: ParsedResumeActionSchema): string {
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
export async function parseResumeAndConvertToMarkdown(text: string): Promise<string> {
    try {
        const parsed = await parseResumeWithAI({ resumeText: text });
        return toMarkdown(parsed);
    } catch(e) {
        console.error("Failed to parse with AI", e);
        // Fallback to a simpler title extraction if AI fails
        return text;
    }
}
