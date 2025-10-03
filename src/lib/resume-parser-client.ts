const markdownLinkRegex = /\[(.*?)\]\((.*?)\)/g;

function markdownToHtml(text: string): string {
    return text.replace(markdownLinkRegex, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}

export type ResumeItem = {
  title: string;
  dateRange: string;
  subtitle: string;
  points: string[];
};

export type ResumeSection = {
  title:string;
  items: (string | ResumeItem)[];
};

export type ParsedResume = {
  name: string;
  contactInfo: string[];
  sections: ResumeSection[];
};

// Main function to parse markdown resume text
export function parseResumeText(markdownText: string): ParsedResume {
    const lines = markdownText.split('\n');

    const parsed: ParsedResume = {
        name: 'Your Name',
        contactInfo: [],
        sections: [],
    };

    if (lines.length === 0) return parsed;

    // Handle name - typically the first non-empty line if it's a heading
    const firstLine = lines.find(l => l.trim() !== '');
    if (firstLine?.startsWith('# ')) {
        parsed.name = firstLine.substring(2).trim();
        lines.splice(lines.indexOf(firstLine), 1);
    } else if (firstLine) {
        parsed.name = firstLine.trim();
        lines.splice(lines.indexOf(firstLine), 1);
    }

    // Handle contact info - typically the line after the name, starting with 'p:' or just text
    const secondLine = lines.find(l => l.trim() !== '');
    if (secondLine?.toLowerCase().startsWith('p: ')) {
        const contactString = secondLine.substring(3).trim();
        parsed.contactInfo = contactString.split('|').map(s => markdownToHtml(s.trim()));
        lines.splice(lines.indexOf(secondLine), 1);
    } else if (secondLine && !secondLine.startsWith('#')) {
         const contactString = secondLine.trim();
         parsed.contactInfo = contactString.split('|').map(s => markdownToHtml(s.trim()));
         lines.splice(lines.indexOf(secondLine), 1);
    }


    let currentSection: ResumeSection | null = null;
    let currentItem: ResumeItem | null = null;

    lines.forEach(line => {
        line = line.trim();
        if (line === '') return;

        if (line.startsWith('## ')) {
            if (currentSection) {
                if (currentItem) currentSection.items.push(currentItem);
                parsed.sections.push(currentSection);
            }
            currentSection = { title: markdownToHtml(line.substring(3).trim()), items: [] };
            currentItem = null;
        } else if (line.startsWith('### ')) {
            if (currentSection && currentItem) {
                currentSection.items.push(currentItem);
            }
            const content = line.substring(4).trim();
            const parts = content.split('|').map(p => p.trim());
            currentItem = { 
                title: markdownToHtml(parts[0] || ''), 
                dateRange: markdownToHtml(parts[1] || ''), 
                subtitle: '', 
                points: [] 
            };
        } else if (line.startsWith('#### ')) {
            if (currentItem) {
                currentItem.subtitle = markdownToHtml(line.substring(5).trim());
            }
        } else if (line.startsWith('* ') || line.startsWith('- ')) {
            const pointText = markdownToHtml(line.substring(2).trim());
            if (currentItem) {
                currentItem.points.push(pointText);
            } else if (currentSection) {
                // For simple lists under a section title (e.g., Skills)
                currentSection.items.push(pointText);
            }
        } else {
            // This is a plain text line, could be a summary or a list of skills without bullets
            if (currentSection) {
                currentSection.items.push(markdownToHtml(line));
            }
        }
    });

    // Push the last processed section and item
    if (currentSection) {
        if (currentItem) currentSection.items.push(currentItem);
        parsed.sections.push(currentSection);
    }

    // Clean up sections that might be empty
    parsed.sections = parsed.sections.filter(s => s.items.length > 0 || s.title.trim() !== '');

    return parsed;
}
