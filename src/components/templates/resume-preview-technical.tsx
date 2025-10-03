import { ParsedResume } from '@/lib/resume-parser-client';
import { Mail, Phone, Linkedin, MapPin, Globe, CheckSquare } from 'lucide-react';
import Image from 'next/image';

type ResumePreviewProps = {
  parsedResume: ParsedResume;
  profilePicture: string | null;
  onSectionClick: (sectionTitle: string) => void;
};

const renderContactInfo = (contactLines: string[]) => {
    return (
      <div className="flex flex-wrap justify-start gap-x-4 gap-y-1.5 text-xs">
        {contactLines.map((line, index) => {
          let icon = null;
          if (line.includes('@')) icon = <Mail className="w-3 h-3 mr-1.5" />;
          else if (line.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)) icon = <Phone className="w-3 h-3 mr-1.5" />;
          else if (line.includes('linkedin.com')) icon = <Linkedin className="w-3 h-3 mr-1.5" />;
          else if (line.match(/(\w+\s*,\s*\w+)|(\w+\s+\w+)/)) icon = <MapPin className="w-3 h-3 mr-1.5" />;
          else icon = <Globe className="w-3 h-3 mr-1.5" />;

          if (line.trim().startsWith('<a')) {
            return <span key={index} className="flex items-center" dangerouslySetInnerHTML={{ __html: line.replace(/<a/g, '<a class="flex items-center hover:text-primary transition-colors"') }} />;
          }

          return (
            <a href={line.startsWith('http') || line.includes('@') ? (line.includes('@') ? `mailto:${line}` : line) : '#'} target="_blank" rel="noopener noreferrer" key={index} className="flex items-center hover:text-primary transition-colors">
              {icon}
              <span dangerouslySetInnerHTML={{ __html: line }} />
            </a>
          );
        })}
      </div>
    );
  };


const ResumePreviewTechnical = ({ parsedResume, profilePicture, onSectionClick }: ResumePreviewProps) => {
  const skillsSection = parsedResume.sections.find(s => s.title.toLowerCase() === 'skills');
  const otherSections = parsedResume.sections.filter(s => s.title.toLowerCase() !== 'skills');

  return (
    <div className="bg-white p-8 shadow-lg aspect-[210/297] w-full text-gray-800 font-sans text-sm">
      <div className="grid grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="col-span-1 border-r border-gray-200 pr-6">
           <div className="text-left mb-8">
            {profilePicture && (
                <div className="w-24 h-24 rounded-full bg-primary mb-4 relative overflow-hidden">
                    <Image src={profilePicture} alt={parsedResume.name} layout="fill" objectFit="cover" />
                </div>
            )}
            <h1 className="text-3xl font-bold tracking-tighter text-gray-900" dangerouslySetInnerHTML={{ __html: parsedResume.name }}></h1>
          </div>
          {parsedResume.contactInfo.length > 0 && 
            <div className="mb-6 space-y-2">
                <h2 className="font-headline text-primary text-sm font-bold tracking-wider cursor-pointer hover:text-blue-700" onClick={() => onSectionClick('Contact')}>CONTACT</h2>
                <div className="text-gray-600">
                    {renderContactInfo(parsedResume.contactInfo)}
                </div>
            </div>
          }
          {skillsSection && (
             <div className="mb-6 space-y-2">
                <h2 
                  className="font-headline text-primary text-sm font-bold tracking-wider cursor-pointer hover:text-blue-700"
                  onClick={() => onSectionClick(skillsSection.title)}
                >SKILLS</h2>
                <div className="flex flex-wrap gap-2">
                    {skillsSection.items.flatMap(item => typeof item === 'string' ? item.split(',').map(s=>s.trim()) : [item.title]).map((skill, i) => (
                        <span key={i} className="bg-gray-200 text-gray-700 text-xs font-medium px-2 py-1 rounded" dangerouslySetInnerHTML={{ __html: skill }}>
                        </span>
                    ))}
                </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="col-span-2">
          {otherSections.map((section, index) => (
            <div key={index} className="mb-5">
              <h2 
                className="font-headline text-primary text-base font-bold tracking-wider mb-2 cursor-pointer hover:text-blue-700"
                onClick={() => onSectionClick(section.title)}
                dangerouslySetInnerHTML={{ __html: section.title.toUpperCase() }}
              >
              </h2>
              <div className="space-y-3">
                {section.items.map((item, itemIndex) => {
                  if (typeof item === 'string') {
                    return <p key={itemIndex} className="text-gray-600 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: item }}></p>;
                  }
                  return (
                    <div key={itemIndex}>
                      <div className="flex justify-between items-baseline">
                        <h3 className="font-semibold text-base" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                        {item.dateRange && <p className="text-xs font-mono text-gray-500" dangerouslySetInnerHTML={{ __html: item.dateRange }}></p>}
                      </div>
                      {item.subtitle && <h4 className="font-medium text-gray-600 italic -mt-1" dangerouslySetInnerHTML={{ __html: item.subtitle }}></h4>}
                      {item.points && item.points.length > 0 && (
                        <ul className="mt-1 space-y-1 text-gray-700">
                          {item.points.map((point, pointIndex) => (
                            <li key={pointIndex} className="flex items-start">
                                <span className="text-primary mr-2 mt-1">&#9656;</span>
                                <span dangerouslySetInnerHTML={{ __html: point }}></span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResumePreviewTechnical;
