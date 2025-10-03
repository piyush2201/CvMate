
import parse from 'html-react-parser';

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


// Function to safely extract text from a node or its children
function getNodeText(node: any): string {
    if (typeof node === 'string') return node.trim();
    if (!node) return '';
    
    // If it's a link, reconstruct the <a> tag
    if (node.type === 'a' && node.props) {
        const href = node.props.href;
        const text = getNodeText(node.props.children);
        return `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
    }

    if (node.props && node.props.children) {
        if (Array.isArray(node.props.children)) {
            return node.props.children.map(getNodeText).join(''); // Use join('') to preserve spacing from HTML
        }
        return getNodeText(node.props.children);
    }
    return '';
}


export function parseResumeText(htmlString: string): ParsedResume {
  try {
    const reactElements = parse(htmlString);

    const parsed: ParsedResume = {
      name: 'Your Name',
      contactInfo: [],
      sections: [],
    };

    if (!reactElements) {
        return parsed;
    }

    const nodes = Array.isArray(reactElements) ? reactElements.flat(Infinity) : [reactElements];

    let currentSection: ResumeSection | null = null;
    let currentItem: ResumeItem | null = null;
    let isHeader = true;

    // First pass to get name and contact info from the top
    if (nodes[0] && nodes[0].type === 'h1') {
        parsed.name = getNodeText(nodes[0]);
    } else if (nodes[0] && typeof nodes[0] === 'string') {
        parsed.name = nodes[0];
    }
    
    if (nodes[1] && nodes[1].type === 'p') {
        const contactText = getNodeText(nodes[1]);
        parsed.contactInfo = contactText.includes('|') ? contactText.split('|').map(s => s.trim()) : [contactText];
    }


    function processNode(node: any) {
        if (!node || typeof node !== 'object' || !node.type) return;

        const text = getNodeText(node).trim();

        switch (node.type) {
            case 'h1':
                isHeader = false;
                parsed.name = text;
                break;
            case 'h2':
                isHeader = false;
                if (currentSection) {
                    if (currentItem) currentSection.items.push(currentItem);
                    parsed.sections.push(currentSection);
                }
                currentSection = { title: text, items: [] };
                currentItem = null;
                break;
            case 'h3':
                 if (currentSection && currentItem) {
                    currentSection.items.push(currentItem);
                 }
                 const parts = text.split('|').map(p => p.trim());
                 currentItem = { title: parts[0] || '', dateRange: parts[1] || '', subtitle: '', points: [] };
                 break;
            case 'h4':
                if (currentItem) {
                    currentItem.subtitle = text;
                }
                break;
            case 'ul':
            case 'ol':
                if (node.props.children) {
                    const listItems = Array.isArray(node.props.children) ? node.props.children : [node.props.children];
                    listItems.forEach((li: any) => {
                        const pointText = getNodeText(li);
                        if (pointText) {
                            if (currentItem) {
                                currentItem.points.push(pointText);
                            } else if (currentSection) {
                                // Handles case like a list of skills under a section
                                 if (currentSection.items.length > 0 && typeof currentSection.items[currentSection.items.length - 1] === 'string') {
                                    currentSection.items[currentSection.items.length - 1] += `, ${pointText}`
                                 } else {
                                     currentSection.items.push(pointText);
                                 }
                            }
                        }
                    });
                }
                break;
            case 'p':
                 if (isHeader && !text.includes('|') && parsed.contactInfo.length === 0) {
                     parsed.contactInfo = [text];
                 } else if (isHeader) {
                     parsed.contactInfo = text.split('|').map(s => s.trim());
                 } else if (currentSection && !currentItem) {
                    currentSection.items.push(text);
                 } else if (currentItem) {
                    // This could be a description under a job title without bullet points.
                    currentItem.points.push(text);
                 }
                break;
        }
    }
    
    nodes.forEach(processNode);

    if (currentSection) {
        if (currentItem) currentSection.items.push(currentItem);
        parsed.sections.push(currentSection);
    }
    
    // Clean up empty sections
    parsed.sections = parsed.sections.filter(s => s.items.length > 0 || s.title);
    
    // If name is still default, grab the first line.
    if (parsed.name === 'Your Name' && htmlString) {
        const firstLine = htmlString.split('\n')[0].replace(/<[^>]*>/g, '').trim();
        if(firstLine) parsed.name = firstLine;
    }
    
    return parsed;

  } catch(e) {
    console.error("Error parsing resume HTML:", e);
    // Fallback to plain text parsing if HTML parsing fails
    return parseResumeFromPlainText(htmlString.replace(/<[^>]*>/g, '\n'));
  }
}

// Fallback for plain text
function parseResumeFromPlainText(text: string): ParsedResume {
    const lines = text.split('\n').map(l => l.trim()).filter(line => line.trim() !== '');
    if (lines.length === 0) {
        return { name: 'Your Name', contactInfo: [], sections: [] };
    }

    const parsed: ParsedResume = {
        name: 'Your Name',
        contactInfo: [],
        sections: [],
    };

    parsed.name = lines.shift() || 'Your Name';
    if(lines.length > 0 && lines[0].includes('|')) {
        parsed.contactInfo = lines.shift()!.split('|').map(s => s.trim());
    }

    let currentSection: ResumeSection | null = null;
    let currentItem: ResumeItem | null = null;
    
    lines.forEach(line => {
        if (line.startsWith('## ')) {
            if (currentSection) {
                if(currentItem) currentSection.items.push(currentItem);
                parsed.sections.push(currentSection);
            }
            currentSection = { title: line.substring(3).trim(), items: [] };
            currentItem = null;
        } else if (line.startsWith('### ')) {
           if (currentSection && currentItem) {
            currentSection.items.push(currentItem);
          }
          const parts = line.substring(4).split('|').map(p => p.trim());
          currentItem = { title: parts[0] || '', dateRange: parts[1] || '', subtitle: '', points: [] };
        } else if (line.startsWith('#### ')) {
          if (currentItem) {
            currentItem.subtitle = line.substring(5).trim();
          }
        } else if (line.startsWith('* ') || line.startsWith('- ')) {
          if (currentItem) {
            currentItem.points.push(line.substring(2).trim());
          } else if (currentSection) {
              if (currentSection.items.length > 0 && typeof currentSection.items[currentSection.items.length - 1] === 'string') {
                 currentSection.items[currentSection.items.length - 1] += `, ${line.substring(2).trim()}`
              } else {
                  currentSection.items.push(line.substring(2).trim());
              }
          }
        } else {
          if (currentSection) {
              if(currentItem) {
                const lastPointIndex = currentItem.points.length - 1;
                if(lastPointIndex >= 0 && !currentItem.points[lastPointIndex].endsWith('.')) {
                  currentItem.points[lastPointIndex] += ` ${line}`;
                } else {
                   currentItem.points.push(line);
                }
              } else {
                currentSection.items.push(line);
              }
          }
        }
    });

    if (currentSection) {
        if(currentItem) currentSection.items.push(currentItem);
        parsed.sections.push(currentSection);
    }
    
    return parsed;
}
