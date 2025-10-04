import { ParsedResume } from '@/lib/resume-parser-client';
import { Mail, Phone, Linkedin, MapPin, Globe } from 'lucide-react';

type ResumePreviewProps = {
  parsedResume: ParsedResume;
  onSectionClick: (sectionTitle: string) => void;
};

const renderContactInfo = (contactLines: string[]) => {
  return (
    <div className="flex flex-wrap justify-start gap-x-6 gap-y-2 text-sm text-gray-700">
      {contactLines.map((line, index) => {
        let icon = null;
        if (line.includes('@')) icon = <Mail className="w-4 h-4 mr-2 text-primary" />;
        else if (line.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)) icon = <Phone className="w-4 h-4 mr-2 text-primary" />;
        else if (line.includes('linkedin.com')) icon = <Linkedin className="w-4 h-4 mr-2 text-primary" />;
        else if (line.match(/(\w+\s*,\s*\w+)|(\w+\s+\w+)/)) icon = <MapPin className="w-4 h-4 mr-2 text-primary" />;
        else icon = <Globe className="w-4 h-4 mr-2 text-primary" />;

        if (line.trim().startsWith('<a')) {
            return <span key={index} className="flex items-center" dangerouslySetInnerHTML={{ __html: line.replace(/<a/g, '<a class="flex items-center hover:underline"') }} />;
        }

        return (
          <a href={line.startsWith('http') || line.includes('@') ? (line.includes('@') ? `mailto:${line}` : line) : '#'} target="_blank" rel="noopener noreferrer" key={index} className="flex items-center hover:underline">
            {icon}
            <span dangerouslySetInnerHTML={{ __html: line }} />
          </a>
        );
      })}
    </div>
  );
};

const ResumePreviewModern = ({ parsedResume, onSectionClick }: ResumePreviewProps) => {
  const skillsSection = parsedResume.sections.find(s => s.title.toLowerCase() === 'skills');
  const educationSection = parsedResume.sections.find(s => s.title.toLowerCase() === 'education');
  const otherSections = parsedResume.sections.filter(s => !['skills', 'education'].includes(s.title.toLowerCase()));

  return (
    <div className="bg-white p-8 shadow-lg w-full text-gray-800 font-sans min-h-[297mm]">
      <header className="flex items-center justify-between border-b-4 border-primary pb-4 mb-6">
        <div>
          <h1 className="text-5xl font-extrabold tracking-tighter text-gray-900" dangerouslySetInnerHTML={{ __html: parsedResume.name }}></h1>
        </div>
      </header>

      {parsedResume.contactInfo.length > 0 &&
        <div className="mb-6">
          {renderContactInfo(parsedResume.contactInfo)}
        </div>
      }
      
      <div className="space-y-6">
        {otherSections.map((section, index) => (
            <div key={`other-${index}`} className="mb-6">
            <h2 
              className="text-sm font-bold text-primary uppercase tracking-widest mb-3 cursor-pointer hover:text-blue-700"
              onClick={() => onSectionClick(section.title)}
              dangerouslySetInnerHTML={{ __html: section.title }}
            >
            </h2>
            <div className="space-y-4 text-sm">
                {section.items.map((item, itemIndex) => {
                if (typeof item === 'string') {
                    return <p key={itemIndex} className="text-gray-600" dangerouslySetInnerHTML={{ __html: item }}></p>;
                }
                return (
                    <div key={itemIndex}>
                    <div className="flex justify-between items-baseline">
                        <h3 className="font-bold text-lg text-gray-800" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                        {item.dateRange && <p className="text-xs font-mono text-gray-500" dangerouslySetInnerHTML={{ __html: item.dateRange }}></p>}
                    </div>
                    {item.subtitle && <h4 className="font-semibold text-gray-600 italic -mt-1" dangerouslySetInnerHTML={{ __html: item.subtitle }}></h4>}
                    {item.points && item.points.length > 0 && (
                        <ul className="list-disc list-outside pl-5 mt-1 space-y-1 text-gray-600">
                        {item.points.map((point, pointIndex) => (
                            <li key={pointIndex} dangerouslySetInnerHTML={{ __html: point }}></li>
                        ))}
                        </ul>
                    )}
                    </div>
                );
                })}
            </div>
            </div>
        ))}
        {skillsSection && (
          <div key="skills" className="mb-6">
            <h2 
              className="text-sm font-bold text-primary uppercase tracking-widest mb-3 cursor-pointer hover:text-blue-700"
              onClick={() => onSectionClick(skillsSection.title)}
              dangerouslySetInnerHTML={{ __html: skillsSection.title }}
            >
            </h2>
            <div className="space-y-3 text-sm">
              {skillsSection.items.map((item, itemIndex) => (
                <p key={itemIndex} className="text-gray-600 bg-gray-100 p-2 rounded" dangerouslySetInnerHTML={{ __html: typeof item === 'string' ? item : item.title }}></p>
              ))}
            </div>
          </div>
        )}
        {educationSection && (
          <div key="education" className="mb-6">
            <h2 
              className="text-sm font-bold text-primary uppercase tracking-widest mb-3 cursor-pointer hover:text-blue-700"
              onClick={() => onSectionClick(educationSection.title)}
              dangerouslySetInnerHTML={{ __html: educationSection.title }}
            >
            </h2>
            <div className="space-y-3 text-sm">
              {educationSection.items.map((item, itemIndex) => {
                if (typeof item === 'string') {
                    return <p key={itemIndex} className="text-gray-600" dangerouslySetInnerHTML={{ __html: item }}></p>;
                }
                return (
                    <div key={itemIndex} className="text-xs">
                        <h3 className="font-bold text-gray-800" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                        {item.subtitle && <h4 className="text-gray-600" dangerouslySetInnerHTML={{ __html: item.subtitle }}></h4>}
                        {item.dateRange && <p className="text-gray-500 font-mono" dangerouslySetInnerHTML={{ __html: item.dateRange }}></p>}
                        {item.points && item.points.length > 0 && (
                            <ul className="mt-1 space-y-1 text-gray-600">
                            {item.points.map((point, pointIndex) => (
                                <li key={pointIndex} dangerouslySetInnerHTML={{ __html: point }}></li>
                            ))}
                            </ul>
                        )}
                    </div>
                );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumePreviewModern;
