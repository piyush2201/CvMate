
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
            return <span key={index} className="flex items-center" dangerouslySetInnerHTML={{ __html: anchor.outerHTML.replace('">', `">${icon?.outerHTML || ''}`) }} />;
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


const ResumePreviewChronological = ({ parsedResume, onSectionClick }: ResumePreviewProps) => {
  return (
    <div className="bg-white p-8 shadow-lg w-full text-gray-800 font-sans text-[10pt] leading-normal min-h-[297mm] overflow-y-auto">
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
        const isSkills = section.title.toLowerCase().includes('technical skills');
        return (
            <div key={index} className="mb-3">
            <h2 
              className="text-sm font-bold text-gray-800 border-b border-gray-400 pb-0.5 mb-2 uppercase tracking-wider cursor-pointer hover:text-primary"
              dangerouslySetInnerHTML={{ __html: section.title }}
              onClick={() => onSectionClick(section.title)}
            >
            </h2>
            <div className="space-y-2 text-sm">
                {isCoursework ? (
                    <ul className="columns-3 list-disc list-inside -mt-2">
                         {section.items.flatMap(item => typeof item === 'string' ? item.split(',').map(s => s.trim()) : []).map((course, itemIndex) => (
                            <li key={itemIndex} className='text-xs' dangerouslySetInnerHTML={{ __html: course }}></li>
                         ))}
                    </ul>
                ) : isSkills ? (
                     <div className="text-xs space-y-1">
                        {section.items.map((item, itemIndex) => {
                            if (typeof item === 'string') {
                                const parts = item.split(':');
                                return (
                                    <div key={itemIndex} className="flex">
                                        <span className="font-bold w-36" dangerouslySetInnerHTML={{ __html: `${parts[0]}:` }}></span>
                                        <span dangerouslySetInnerHTML={{ __html: parts.slice(1).join(':').trim() }}></span>
                                    </div>
                                )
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
                            <h3 className="font-bold text-base-content" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                            <div className="text-right">
                                <p className="text-xs font-semibold" dangerouslySetInnerHTML={{ __html: item.dateRange }}></p>
                                {item.subtitle && <p className="text-xs text-gray-500" dangerouslySetInnerHTML={{ __html: item.subtitle.split('|').pop()?.trim() || '' }}></p>}
                            </div>
                        </div>
                         {item.subtitle && !isSkills && <h4 className="font-semibold text-gray-600 text-xs" dangerouslySetInnerHTML={{ __html: item.subtitle.split('|')[0].trim() }}></h4>}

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

export default ResumePreviewChronological;
