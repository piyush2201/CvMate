import { ParsedResume } from '@/lib/resume-parser-client';
import { Mail, Phone, Linkedin, MapPin, Globe } from 'lucide-react';

type ResumePreviewProps = {
  parsedResume: ParsedResume;
};

const renderContactInfo = (contactLines: string[]) => {
    return (
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-gray-500">
        {contactLines.map((line, index) => (
            <a href={line.startsWith('http') || line.includes('@') ? (line.includes('@') ? `mailto:${line}` : line) : '#'} target="_blank" rel="noopener noreferrer" key={index} className="hover:text-primary">
              {line}
            </a>
        ))}
      </div>
    );
  };

const ResumePreviewMinimalist = ({ parsedResume }: ResumePreviewProps) => {
  return (
    <div className="bg-white p-10 shadow-lg aspect-[210/297] w-full text-gray-800 font-sans">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-light tracking-widest text-gray-900 uppercase">{parsedResume.name}</h1>
        {parsedResume.contactInfo.length > 0 && 
            <div className="mt-2">
                {renderContactInfo(parsedResume.contactInfo)}
            </div>
        }
      </div>
      
      <div className="space-y-6">
        {parsedResume.sections.map((section, index) => (
          <div key={index}>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
              {section.title}
            </h2>
            <div className="space-y-4 text-sm">
              {section.items.map((item, itemIndex) => {
                if (typeof item === 'string') {
                  return <p key={itemIndex} className="text-gray-700 text-xs leading-relaxed">{item}</p>;
                }
                return (
                  <div key={itemIndex}>
                    <div className="flex justify-between items-baseline">
                      <h3 className="font-medium text-base text-gray-800">{item.title}</h3>
                      {item.dateRange && <p className="text-xs text-gray-500">{item.dateRange}</p>}
                    </div>
                    {item.subtitle && <h4 className="text-sm text-gray-600 -mt-1">{item.subtitle}</h4>}
                    {item.points && item.points.length > 0 && (
                      <ul className="list-disc list-outside pl-4 mt-2 space-y-1 text-xs text-gray-600 leading-relaxed">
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
    </div>
  );
};

export default ResumePreviewMinimalist;
