
export type ResumeItem = {
  title: string;
  dateRange: string;
  subtitle: string;
  points: string[];
};

export type ResumeSection = {
  title: string;
  items: (string | ResumeItem)[];
};

export type ParsedResume = {
  name: string;
  contactInfo: string[];
  sections: ResumeSection[];
};

// Main function to parse HTML resume text
export function parseResumeText(htmlText: string): ParsedResume {
    if (typeof window === 'undefined') {
        return { name: '', contactInfo: [], sections: [] };
    }

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlText;

    const parsed: ParsedResume = {
        name: 'Your Name',
        contactInfo: [],
        sections: [],
    };

    const children = Array.from(tempDiv.children);
    if (children.length === 0 && htmlText.trim()) {
        // Fallback for plain text
        const lines = htmlText.split('\n').filter(l => l.trim() !== '');
        if (lines.length > 0) parsed.name = lines.shift() || 'Your Name';
        if (lines.length > 0) parsed.contactInfo = lines.shift()?.split(/[,|]/).map(s => s.trim()) || [];
        if (lines.length > 0) parsed.sections.push({ title: 'Summary', items: lines });
        return parsed;
    }

    // First H1 or P is the name
    const nameElement = children.find(el => el.tagName === 'H1' || el.tagName === 'P');
    if (nameElement) {
        parsed.name = nameElement.innerHTML;
        nameElement.remove();
    }
    
    // The next P is contact info
    const contactElement = Array.from(tempDiv.children).find(el => el.tagName === 'P');
     if (contactElement) {
        parsed.contactInfo = contactElement.innerHTML.split(/ \| /).map(s => {
          const span = document.createElement('span');
          span.innerHTML = s.trim();
          if (span.firstElementChild?.tagName === 'A') {
            return span.firstElementChild.outerHTML;
          }
          return span.innerHTML;
        });
        contactElement.remove();
    }

    let currentSection: ResumeSection | null = null;
    let currentItem: ResumeItem | null = null;

    for (const el of Array.from(tempDiv.children)) {
        if (el.tagName === 'H2') {
            if (currentSection) {
                if (currentItem) currentSection.items.push(currentItem);
                parsed.sections.push(currentSection);
            }
            currentSection = { title: el.innerHTML, items: [] };
            currentItem = null;
        } else if (el.tagName === 'H3') {
            if (currentSection && currentItem) {
                currentSection.items.push(currentItem);
            }
            const content = el.innerHTML;
            const parts = content.split('|').map(p => p.trim());
            currentItem = { title: parts[0] || '', dateRange: parts[1] || '', subtitle: '', points: [] };
        } else if (el.tagName === 'H4') {
            if (currentItem) {
                currentItem.subtitle = el.innerHTML;
            }
        } else if (el.tagName === 'UL') {
            const points = Array.from(el.querySelectorAll('li')).map(li => li.innerHTML);
            if (currentItem) {
                currentItem.points.push(...points);
            } else if (currentSection) {
                // This handles cases where a section (like Skills) is just a list
                currentSection.items.push(...points.map(p => {
                    const temp = document.createElement('div');
                    temp.innerHTML = p;
                    // If the list item contains a <p> tag, just use the inner content
                    const pTag = temp.querySelector('p');
                    if (pTag) return pTag.innerHTML;
                    return p;
                }));
            }
        } else if (el.tagName === 'P' || el.tagName === 'DIV') {
            if (currentSection) {
                currentSection.items.push(el.innerHTML);
            }
        } else if (el.tagName === 'BLOCKQUOTE') {
            if (currentSection) {
                currentSection.items.push(el.innerHTML);
            }
        } else if (el.tagName === 'PRE') {
             if (currentSection) {
                currentSection.items.push(el.outerHTML);
            }
        } else if (el.tagName === 'HR') {
            if (currentSection) {
                currentSection.items.push('<hr />');
            }
        }
    }

    // Push the last processed section and item
    if (currentSection) {
        if (currentItem) currentSection.items.push(currentItem);
        parsed.sections.push(currentSection);
    }
    
    // Clean up sections that might be empty
    parsed.sections = parsed.sections.filter(s => s.items.length > 0 || s.title.trim() !== '');

    return parsed;
}
