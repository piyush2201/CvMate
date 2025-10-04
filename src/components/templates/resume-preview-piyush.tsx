import { ParsedResume } from '@/lib/resume-parser-client';
import { Mail, Phone, Linkedin, MapPin, Globe, Github } from 'lucide-react';

type ResumePreviewProps = {
  parsedResume: ParsedResume;
  onSectionClick: (sectionTitle: string) => void;
};

const renderContactInfo = (contactLines: string[]) => {
  return (
    <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs text-gray-600">
      {contactLines.map((line, index) => {
        let icon = null;
        const lowerLine = line.toLowerCase();
        if (lowerLine.includes('@')) icon = <Mail className="w-3 h-3 mr-1.5" />;
        else if (lowerLine.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)) icon = <Phone className="w-3 h-3 mr-1.5" />;
        else if (lowerLine.includes('linkedin.com')) icon = <Linkedin className="w-3 h-3 mr-1.5" />;
        else if (lowerLine.includes('github.com')) icon = <Github className="w-3 h-3 mr-1.5" />;
        else if (lowerLine.includes(',')) icon = <MapPin className="w-3 h-3 mr-1.5" />;
        else if (lowerLine.includes('http')) icon = <Globe className="w-3 h-3 mr-1.5" />;

        if (line.trim().startsWith('<a')) {
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = line;
          const anchor = tempDiv.firstElementChild;
          if(anchor){
            anchor.classList.add('flex', 'items-center', 'hover:text-primary');
            const iconHTML = icon ? (icon.type as any).render().props.children.map((c:any) => c.props).reduce((acc:string, val:any) => acc + `<${val.as} class="${val.className}" width="${val.width}" height="${val.height}" fill="${val.fill}" stroke="${val.stroke}" stroke-width="${val.strokeWidth}" stroke-linecap="${val.strokeLinecap}" stroke-linejoin="${val.strokeLinejoin}">${val.children.map((child:any)=>`<${child.as} ${Object.keys(child.props).map(p=>`${p}="${child.props[p]}"`).join(" ")}/>`).join("")}</${val.as}>`, "") : ""
            return <span key={index} className="flex items-center" dangerouslySetInnerHTML={{ __html: anchor.outerHTML.replace('">', `">${iconHTML}`) }} />;
          }
        }
        
        const isLink = lowerLine.startsWith('http') || lowerLine.includes('@') || lowerLine.includes('linkedin.com') || lowerLine.includes('github.com');
        const href = isLink ? (lowerLine.includes('@') ? `mailto:${line}` : (!lowerLine.startsWith('http') ? `https://${line}` : line)) : '#';

        return (
          <a href={href} target="_blank" rel="noopener noreferrer" key={index} className="flex items-center hover:text-primary">
            {icon}
            <span dangerouslySetInnerHTML={{ __html: line.replace(/https?:\/\//, '') }} />
          </a>
        );
      })}
    </div>
  );
};


const ResumePreviewPiyush = ({ parsedResume, onSectionClick }: ResumePreviewProps) => {
  return (
    <div className="bg-white p-8 shadow-lg aspect-[210/297] w-full text-gray-800 font-sans text-[10pt] leading-normal">
      <div className="text-center mb-4">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 uppercase" dangerouslySetInnerHTML={{ __html: parsedResume.name }}></h1>
        {parsedResume.contactInfo.length > 0 && 
            <div className="mt-2">
                {renderContactInfo(parsedResume.contactInfo)}
            </div>
        }
      </div>
      
      {parsedResume.sections.map((section, index) => {
        const isCoursework = section.title.toLowerCase().includes('coursework');
        const isSkills = section.title.toLowerCase().includes('skills summary');
        
        return (
            <div key={index} className="mb-3">
            <h2 
              className="text-sm font-bold text-gray-800 border-b-2 border-gray-300 pb-1 mb-2 uppercase tracking-wider cursor-pointer hover:text-primary"
              dangerouslySetInnerHTML={{ __html: section.title }}
              onClick={() => onSectionClick(section.title)}
            >
            </h2>
            <div className="space-y-2">
                {isSkills ? (
                     <div className="text-xs space-y-1">
                        {section.items.map((item, itemIndex) => {
                            if (typeof item === 'string') {
                                const tempEl = document.createElement('div');
                                tempEl.innerHTML = item;
                                const strongTag = tempEl.querySelector('strong');
                                if (strongTag) {
                                  const category = strongTag.innerHTML;
                                  const skills = tempEl.innerText.replace(strongTag.innerText, '').replace(':', '').trim();
                                  return (
                                      <div key={itemIndex} className="flex">
                                          <span className="font-bold w-24">{category}</span>
                                          <span>{skills}</span>
                                      </div>
                                  )
                                }
                            }
                            return null;
                        })}
                    </div>
                ) : (
                    section.items.map((item, itemIndex) => {
                    if (typeof item === 'string') {
                        return <p key={itemIndex} className="text-gray-700" dangerouslySetInnerHTML={{ __html: item }}></p>;
                    }
                    return (
                        <div key={itemIndex} className="[&:not(:first-child)]:mt-2">
                          <div className="flex justify-between items-baseline">
                            <h3 className="font-bold text-sm" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                            {item.dateRange && <p className="text-xs font-semibold" dangerouslySetInnerHTML={{ __html: item.dateRange }}></p>}
                          </div>
                         {item.subtitle && <h4 className="font-semibold text-gray-600 text-xs -mt-1" dangerouslySetInnerHTML={{ __html: item.subtitle }}></h4>}

                        {item.points && item.points.length > 0 && (
                            <ul className="list-disc list-outside pl-4 mt-1 space-y-0.5 text-gray-700 text-xs">
                            {item.points.map((point, pointIndex) => (
                                <li key={pointIndex} dangerouslySetInnerHTML={{ __html: point }}></li>
                            ))}
                            </ul>
                        )}
                        </div>
                    );
                    })
                )}
            </div>
            </div>
        )
      })}
    </div>
  );
};

export default ResumePreviewPiyush;
