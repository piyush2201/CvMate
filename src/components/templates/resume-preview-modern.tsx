import { ParsedResume } from '@/lib/resume-parser-client';
import { Mail, Phone, Linkedin, MapPin, Globe } from 'lucide-react';

type ResumePreviewProps = {
  parsedResume: ParsedResume;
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

        return (
          <a href={line.startsWith('http') || line.includes('@') ? (line.includes('@') ? `mailto:${line}` : line) : '#'} target="_blank" rel="noopener noreferrer" key={index} className="flex items-center hover:underline">
            {icon}
            {line}
          </a>
        );
      })}
    </div>
  );
};

const ResumePreviewModern = ({ parsedResume }: ResumePreviewProps) => {
  return (
    <div className="bg-white p-8 shadow-lg aspect-[210/297] w-full text-gray-800 font-sans">
      <header className="flex items-center justify-between border-b-4 border-primary pb-4 mb-6">
        <div>
          <h1 className="text-5xl font-extrabold tracking-tighter text-gray-900">{parsedResume.name}</h1>
        </div>
      </header>

      {parsedResume.contactInfo.length > 0 &&
        <div className="mb-6">
          {renderContactInfo(parsedResume.contactInfo)}
        </div>
      }
      
      <div className="grid grid-cols-3 gap-8">
        <div className="col-span-2">
            {parsedResume.sections.filter(s => !['skills', 'education'].includes(s.title.toLowerCase())).map((section, index) => (
                <div key={index} className="mb-6">
                <h2 className="text-sm font-bold text-primary uppercase tracking-widest mb-3">
                    {section.title}
                </h2>
                <div className="space-y-4 text-sm">
                    {section.items.map((item, itemIndex) => {
                    if (typeof item === 'string') {
                        return <p key={itemIndex} className="text-gray-600">{item}</p>;
                    }
                    return (
                        <div key={itemIndex}>
                        <div className="flex justify-between items-baseline">
                            <h3 className="font-bold text-lg text-gray-800">{item.title}</h3>
                            {item.dateRange && <p className="text-xs font-mono text-gray-500">{item.dateRange}</p>}
                        </div>
                        {item.subtitle && <h4 className="font-semibold text-gray-600 italic -mt-1">{item.subtitle}</h4>}
                        {item.points && item.points.length > 0 && (
                            <ul className="list-disc list-outside pl-5 mt-1 space-y-1 text-gray-600">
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
        <div className="col-span-1">
             {parsedResume.sections.filter(s => ['skills', 'education'].includes(s.title.toLowerCase())).map((section, index) => (
                <div key={index} className="mb-6">
                <h2 className="text-sm font-bold text-primary uppercase tracking-widest mb-3">
                    {section.title}
                </h2>
                <div className="space-y-3 text-sm">
                    {section.items.map((item, itemIndex) => {
                    if (typeof item === 'string') {
                        return <p key={itemIndex} className="text-gray-600 bg-gray-100 p-2 rounded">{item}</p>;
                    }
                    return (
                        <div key={itemIndex} className="text-xs">
                            <h3 className="font-bold text-gray-800">{item.title}</h3>
                            {item.subtitle && <h4 className="text-gray-600">{item.subtitle}</h4>}
                            {item.dateRange && <p className="text-gray-500 font-mono">{item.dateRange}</p>}
                            {item.points && item.points.length > 0 && (
                                <ul className="mt-1 space-y-1 text-gray-600">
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
    </div>
  );
};

export default ResumePreviewModern;
