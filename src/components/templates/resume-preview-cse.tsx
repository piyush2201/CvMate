
import { ParsedResume } from '@/lib/resume-parser-client';
import { Mail, Phone, Linkedin, MapPin, Globe, Github } from 'lucide-react';
import React from 'react';

type ResumePreviewProps = {
  parsedResume: ParsedResume;
  onSectionClick: (sectionTitle: string) => void;
};

const renderContactInfo = (contactLines: string[]) => {
  return (
    <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs text-gray-600">
      {contactLines.map((line, index) => {
        let icon: React.ReactNode | null = null;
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
          const anchor = tempDiv.firstElementChild as HTMLAnchorElement;
          if (anchor) {
            const href = anchor.getAttribute('href') || '#';
            const text = anchor.innerHTML;
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" key={index} className="flex items-center hover:text-primary">
                {icon}
                <span dangerouslySetInnerHTML={{ __html: text }} />
              </a>
            );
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


const ResumePreviewCse = ({ parsedResume, onSectionClick }: ResumePreviewProps) => {
  return (
    <div className="bg-white p-8 shadow-lg w-full text-gray-800 font-sans text-[10pt] leading-normal min-h-[297mm] overflow-y-auto">
      <div className="text-center mb-4">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900" dangerouslySetInnerHTML={{ __html: parsedResume.name }}></h1>
        {parsedResume.contactInfo.length > 0 && 
            <div className="mt-2">
                {renderContactInfo(parsedResume.contactInfo)}
            </div>
        }
      </div>
      
      {parsedResume.sections.map((section, index) => {
        const isSkills = section.title.toLowerCase().includes('skills');
        const isWorkExperience = section.title.toLowerCase().includes('work experience');

        return (
            <div key={index} className="mb-4">
            <h2 
              className="text-sm font-bold text-gray-800 border-b border-gray-400 pb-0.5 mb-2 tracking-wide cursor-pointer hover:text-primary"
              dangerouslySetInnerHTML={{ __html: section.title }}
              onClick={() => onSectionClick(section.title)}
            >
            </h2>
            <div className="space-y-3 text-sm">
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
                                          <span className="font-bold w-32">{category}</span>
                                          <span className="flex-1" dangerouslySetInnerHTML={{__html: skills}}></span>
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
                        <div key={itemIndex} className="[&:not(:first-child)]:mt-3">
                          <div className="flex justify-between items-baseline">
                            <h3 className="font-bold" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                            {isWorkExperience ? null : <p className="text-xs font-semibold text-gray-600" dangerouslySetInnerHTML={{ __html: item.dateRange }}></p>}
                          </div>
                         <div className="flex justify-between items-baseline -mt-1">
                            <h4 className="font-semibold text-gray-600 italic text-xs" dangerouslySetInnerHTML={{ __html: item.subtitle }}></h4>
                            {isWorkExperience ? <p className="text-xs font-semibold text-gray-600" dangerouslySetInnerHTML={{ __html: item.dateRange }}></p> : null}
                         </div>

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

export default ResumePreviewCse;
