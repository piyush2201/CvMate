import { ParsedResume } from '@/lib/resume-parser-client';
import { Mail, Phone, Linkedin, MapPin, Globe } from 'lucide-react';

type ResumePreviewProps = {
  parsedResume: ParsedResume;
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

          return (
            <a href={line.startsWith('http') || line.includes('@') ? (line.includes('@') ? `mailto:${line}` : line) : '#'} target="_blank" rel="noopener noreferrer" key={index} className="flex items-center hover:text-primary">
              {icon}
              {line}
            </a>
          );
        })}
      </div>
    );
  };


const ResumePreviewClassic = ({ parsedResume }: ResumePreviewProps) => {
  return (
    <div className="bg-white p-8 shadow-lg aspect-[210/297] w-full text-gray-800 font-serif">
      <div className="text-center mb-6">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900">{parsedResume.name}</h1>
        {parsedResume.contactInfo.length > 0 && 
            <div className="mt-2">
                {renderContactInfo(parsedResume.contactInfo)}
            </div>
        }
      </div>
      
      {parsedResume.sections.map((section, index) => (
        <div key={index} className="mb-4">
          <h2 className="text-lg font-bold text-primary border-b-2 border-primary pb-1 mb-2 uppercase tracking-widest">
            {section.title}
          </h2>
          <div className="space-y-3 text-sm">
            {section.items.map((item, itemIndex) => {
              if (typeof item === 'string') {
                return <p key={itemIndex} className="text-gray-700">{item}</p>;
              }
              return (
                <div key={itemIndex} className="[&:not(:first-child)]:mt-3">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-semibold text-base">{item.title}</h3>
                    {item.dateRange && <p className="text-xs font-mono text-gray-500">{item.dateRange}</p>}
                  </div>
                  {item.subtitle && <h4 className="font-medium text-gray-600 italic">{item.subtitle}</h4>}
                  {item.points && item.points.length > 0 && (
                    <ul className="list-disc list-outside pl-5 mt-1 space-y-1 text-gray-700">
                      {item.points.map((point, pointIndex) => (
                        <li key={pointIndex}>{point}</li>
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
