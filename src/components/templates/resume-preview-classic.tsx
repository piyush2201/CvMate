import { ParsedResume } from '@/lib/resume-parser-client';
import { Mail, Phone, Linkedin, MapPin, Globe } from 'lucide-react';

type ResumePreviewProps = {
  parsedResume: ParsedResume;
  onSectionClick: (sectionTitle: string) => void;
};

const renderContactInfo = (contactLines: string[]) => {
    return (
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-gray-600">
        {contactLines.map((line, index) => {
          let icon = null;
          if (line.includes('@')) icon = <Mail className="w-3 h-3 mr-1.5" />;
          else if (line.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)) icon = <Phone className="w-3 h-3 mr-1.5" />;
          else if (line.includes('linkedin.com')) icon = <Linkedin className="w-3 h-3 mr-1.5" />;
          else if (line.match(/(\w+\s*,\s*\w+)|(\w+\s+\w+)/)) icon = <MapPin className="w-3 h-3 mr-1.5" />;
          else icon = <Globe className="w-3 h-3 mr-1.5" />;

          if (line.trim().startsWith('<a')) {
            return <span key={index} className="flex items-center" dangerouslySetInnerHTML={{ __html: line.replace(/<a/g, '<a class="flex items-center hover:text-primary"') }} />;
          }

          return (
            <a href={line.startsWith('http') || line.includes('@') ? (line.includes('@') ? `mailto:${line}` : line) : '#'} target="_blank" rel="noopener noreferrer" key={index} className="flex items-center hover:text-primary">
              {icon}
              <span dangerouslySetInnerHTML={{ __html: line }} />
            </a>
          );
        })}
      </div>
    );
  };


const ResumePreviewClassic = ({ parsedResume, onSectionClick }: ResumePreviewProps) => {
  return (
    <div className="bg-white p-8 shadow-lg w-full text-gray-800 font-serif min-h-[297mm] overflow-y-auto">
      <div className="text-center mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900" dangerouslySetInnerHTML={{ __html: parsedResume.name }}></h1>
        {parsedResume.contactInfo.length > 0 && 
            <div className="mt-2">
                {renderContactInfo(parsedResume.contactInfo)}
            </div>
        }
      </div>
      
      {parsedResume.sections.map((section, index) => (
        <div key={index} className="mb-4">
          <h2 
            className="text-lg font-bold text-primary border-b-2 border-primary pb-1 mb-2 uppercase tracking-widest cursor-pointer hover:text-blue-700"
            dangerouslySetInnerHTML={{ __html: section.title }}
            onClick={() => onSectionClick(section.title)}
          >
          </h2>
          <div className="space-y-3 text-sm">
            {section.items.map((item, itemIndex) => {
              if (typeof item === 'string') {
                return <p key={itemIndex} className="text-gray-700" dangerouslySetInnerHTML={{ __html: item }}></p>;
              }
              return (
                <div key={itemIndex} className="[&:not(:first-child)]:mt-3">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-semibold text-base" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                    {item.dateRange && <p className="text-xs font-mono text-gray-500" dangerouslySetInnerHTML={{ __html: item.dateRange }}></p>}
                  </div>
                  {item.subtitle && <h4 className="font-medium text-gray-600 italic" dangerouslySetInnerHTML={{ __html: item.subtitle }}></h4>}
                  {item.points && item.points.length > 0 && (
                    <ul className="list-disc list-outside pl-5 mt-1 space-y-1 text-gray-700">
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
    </div>
  );
};

export default ResumePreviewClassic;
