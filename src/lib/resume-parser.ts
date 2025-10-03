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

export function parseResumeText(text: string): ParsedResume {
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
        // This is a simple text item in a section like Skills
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
          // A simple paragraph in a section (e.g. summary)
          if(currentItem) {
            // This is likely a continuation of a bullet point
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
  
  // A special case for skills where bullet points become a single string
  parsed.sections.forEach(section => {
      if(section.title.toLowerCase().includes('skills') && section.items.every(i => typeof i === 'string')) {
          const allSkills = section.items.join(', ');
          const skillsAsItem: ResumeItem = {
              title: '', dateRange: '', subtitle: '',
              points: allSkills.split(',').map(s => s.trim())
          };
          
          // Simplified display for skills: just a list of points
          const skillText = section.items.join('. ');
          section.items = [skillText];
      }
  });


  return parsed;
}
