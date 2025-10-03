import { ParsedResume } from '@/lib/resume-parser-client';
import { Mail, Phone, Linkedin, MapPin, Globe } from 'lucide-react';
import Image from 'next/image';

type ResumePreviewProps = {
  parsedResume: ParsedResume;
  profilePicture: string | null;
  onSectionClick: (sectionTitle: string) => void;
};

const renderContactInfo = (contactLines: string[]) => {
  return (
    <div className="flex flex-col items-center gap-y-2 text-sm text-gray-200">
      {contactLines.map((line, index) => {
        let icon = null;
        if (line.includes('@')) icon = <Mail className="w-4 h-4 mr-2" />;
        else if (line.match(/\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)) icon = <Phone className="w-4 h-4 mr-2" />;
        else if (line.includes('linkedin.com')) icon = <Linkedin className="w-4 h-4 mr-2" />;
        else if (line.match(/(\w+\s*,\s*\w+)|(\w+\s+\w+)/)) icon = <MapPin className="w-4 h-4 mr-2" />;
        else icon = <Globe className="w-4 h-4 mr-2" />;

        if (line.trim().startsWith('<a')) {
            return <span key={index} className="flex items-center" dangerouslySetInnerHTML={{ __html: line.replace(/<a/g, '<a class="flex items-center hover:text-cyan-300 transition-colors"') }} />;
        }

        return (
          <a href={line.startsWith('http') || line.includes('@') ? (line.includes('@') ? `mailto:${line}` : line) : '#'} target="_blank" rel="noopener noreferrer" key={index} className="flex items-center hover:text-cyan-300 transition-colors">
            {icon}
            <span dangerouslySetInnerHTML={{ __html: line }} />
          </a>
        );
      })}
    </div>
  );
};

const ResumePreviewCreative = ({ parsedResume, profilePicture, onSectionClick }: ResumePreviewProps) => {
  const summarySection = parsedResume.sections.find(s => s.title.toLowerCase() === 'professional summary');
  const otherSections = parsedResume.sections.filter(s => s.title.toLowerCase() !== 'professional summary');

  return (
    <div className="bg-white shadow-lg aspect-[210/297] w-full flex text-sm font-sans">
      {/* Left Column */}
      <div className="w-1/3 bg-gray-800 text-white p-6 flex flex-col">
        <div className="text-center mt-4">
          <div className="w-32 h-32 rounded-full bg-primary mx-auto mb-4 flex items-center justify-center relative overflow-hidden">
            {profilePicture ? (
              <Image src={profilePicture} alt={parsedResume.name} layout="fill" objectFit="cover" />
            ) : (
                <span className="text-6xl font-bold text-white">
                    {parsedResume.name.split(' ').map(n => n[0]).join('')}
                </span>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white" dangerouslySetInnerHTML={{ __html: parsedResume.name }}></h1>
          <div className="mt-4">
            {renderContactInfo(parsedResume.contactInfo)}
          </div>
        </div>

        <div className="mt-8 flex-grow">
            {summarySection && (
                <div className="mb-6">
                    <h2 
                      className="text-lg font-bold text-primary uppercase tracking-wider border-b-2 border-primary pb-1 mb-2 cursor-pointer hover:text-cyan-300"
                      onClick={() => onSectionClick(summarySection.title)}
                      dangerouslySetInnerHTML={{ __html: summarySection.title }}
                    ></h2>
                    <p className="text-gray-300 text-xs" dangerouslySetInnerHTML={{ __html: summarySection.items.map(item => typeof item === 'string' ? item : '').join(' ') }}>
                    </p>
                </div>
            )}
        </div>
      </div>

      {/* Right Column */}
      <div className="w-2/3 p-6 bg-gray-50 overflow-y-auto">
        {otherSections.map((section, index) => (
          <div key={index} className="mb-5">
            <h2 
              className="text-xl font-extrabold text-gray-800 border-b-2 border-gray-300 pb-1 mb-3 uppercase tracking-wide cursor-pointer hover:text-primary"
              onClick={() => onSectionClick(section.title)}
              dangerouslySetInnerHTML={{ __html: section.title }}
            >
            </h2>
            <div className="space-y-4 text-gray-700">
              {section.items.map((item, itemIndex) => {
                if (typeof item === 'string') {
                  return <p key={itemIndex} dangerouslySetInnerHTML={{ __html: item }}></p>;
                }
                return (
                  <div key={itemIndex}>
                    <div className="flex justify-between items-baseline">
                      <h3 className="font-bold text-base text-primary" dangerouslySetInnerHTML={{ __html: item.title }}></h3>
                      {item.dateRange && <p className="text-xs font-mono text-gray-500" dangerouslySetInnerHTML={{ __html: item.dateRange }}></p>}
                    </div>
                    {item.subtitle && <h4 className="font-semibold text-gray-600 italic -mt-1" dangerouslySetInnerHTML={{ __html: item.subtitle }}></h4>}
                    {item.points && item.points.length > 0 && (
                      <ul className="list-disc list-outside pl-5 mt-1 space-y-1 text-sm">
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
    </div>
  );
};

export default ResumePreviewCreative;
