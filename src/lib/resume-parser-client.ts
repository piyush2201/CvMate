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
    if (node.props && node.props.children) {
        if (Array.isArray(node.props.children)) {
            return node.props.children.map(getNodeText).join(' ');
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

    const nodes = Array.isArray(reactElements) ? reactElements : [reactElements];

    let currentSection: ResumeSection | null = null;
    let currentItem: ResumeItem | null = null;
    let isHeader = true;

    function processNode(node: any) {
        if (!node || typeof node !== 'object' || !node.type) return;

        const text = getNodeText(node).trim();

        if (node.type === 'h2') {
            isHeader = false;
            if (currentSection) {
                if (currentItem) currentSection.items.push(currentItem);
                parsed.sections.push(currentSection);
            }
            currentSection = { title: text, items: [] };
            currentItem = null;
        } else if (node.type === 'h3') {
            if (currentSection && currentItem) {
                currentSection.items.push(currentItem);
            }
            const parts = text.split('|').map(p => p.trim());
            currentItem = { title: parts[0] || '', dateRange: parts[1] || '', subtitle: '', points: [] };
        } else if (node.type === 'h4') {
            if (currentItem) {
                currentItem.subtitle = text;
            }
        } else if (node.type === 'ul' || node.type === 'ol') {
            if(node.props.children) {
                const listItems = Array.isArray(node.props.children) ? node.props.children : [node.props.children];
                listItems.forEach((li: any) => {
                    const pointText = getNodeText(li);
                    if (currentItem) {
                        currentItem.points.push(pointText);
                    } else if (currentSection) {
                         if (!currentSection.items.length || typeof currentSection.items[0] !== 'string') {
                           currentSection.items.push(pointText);
                         } else {
                           currentSection.items[0] += `, ${pointText}`;
                         }
                    }
                });
            }
        } else if (node.type === 'p') {
             if (isHeader) {
                if (parsed.name === 'Your Name' && parsed.contactInfo.length === 0) {
                   // A common pattern is Name on one line, contact on the next
                   // This is a heuristic and might need adjustment.
                   const potentialName = getNodeText(nodes[0]);
                   const potentialContact = text;
                   parsed.name = potentialName;
                   parsed.contactInfo = potentialContact.split('|').map(s => s.trim());
                }
             } else if(currentSection) {
                if(!currentItem) {
                    currentSection.items.push(text);
                } else {
                    // This could be a description under a job title without bullet points, but our format uses points.
                    // For now, let's add it as a point.
                    currentItem.points.push(text);
                }
             }
        } else {
             // Handle top-level text nodes, could be name or contact info
             if (isHeader) {
                if(parsed.name === 'Your Name') {
                    parsed.name = text;
                }
             }
        }
    }

    // Heuristic for name and contact
    if (nodes.length > 0) {
        const firstNodeText = getNodeText(nodes[0]);
        if (firstNodeText) parsed.name = firstNodeText;

        if(nodes.length > 1) {
            const secondNodeText = getNodeText(nodes[1]);
            if (secondNodeText && secondNodeText.includes('|')) {
                parsed.contactInfo = secondNodeText.split('|').map(s => s.trim());
            }
        }
    }


    nodes.forEach(processNode);

    if (currentSection) {
        if (currentItem) currentSection.items.push(currentItem);
        parsed.sections.push(currentSection);
    }
    
    // Clean up empty sections
    parsed.sections = parsed.sections.filter(s => s.items.length > 0 || s.title);
    
    return parsed;

  } catch(e) {
    console.error("Error parsing resume HTML:", e);
    // Fallback to plain text parsing if HTML parsing fails
    return parseResumeFromPlainText(htmlString);
  }
}

// Fallback for plain text, similar to the old parser
function parseResumeFromPlainText(text: string): ParsedResume {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0) {
        return { name: 'Your Name', contactInfo: [], sections: [] };
    }

    const parsed: ParsedResume = {
        name: 'Your Name',
        contactInfo: [],
        sections: [],
    };

    let currentSection: ResumeSection | null = null;
    let currentItem: ResumeItem | null = null;
    let isHeader = true;

    lines.forEach(line => {
        line = line.trim();
        if (line.startsWith('## ')) {
            isHeader = false;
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
            const parts = line.substring(5).split('|').map(p => p.trim());
            currentItem.subtitle = parts.join(' | ');
          }
        } else if (line.startsWith('* ')) {
          if (currentItem) {
            currentItem.points.push(line.substring(2).trim());
          } else if (currentSection) {
             if (!currentSection.items.length || typeof currentSection.items[0] !== 'string') {
               currentSection.items.push(line.substring(2).trim());
             } else {
               currentSection.items[0] += `, ${line.substring(2).trim()}`;
             }
          }
        } else {
          if (isHeader) {
            if (parsed.name === 'Your Name') {
              parsed.name = line;
            } else {
              parsed.contactInfo = line.split('|').map(s => s.trim());
            }
          } else if (currentSection) {
              if(currentItem) {
                const lastPointIndex = currentItem.points.length - 1;
                if(lastPointIndex >= 0) {
                  currentItem.points[lastPointIndex] += ` ${line}`;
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