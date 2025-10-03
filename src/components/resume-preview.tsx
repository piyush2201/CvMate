import { useMemo, forwardRef, useEffect, useState } from 'react';
import { parseResumeText, ParsedResume } from '@/lib/resume-parser-client';
import ResumePreviewClassic from './templates/resume-preview-classic';
import ResumePreviewModern from './templates/resume-preview-modern';
import ResumePreviewCreative from './templates/resume-preview-creative';
import showdown from 'showdown';

const converter = new showdown.Converter();

type ResumePreviewProps = {
  resumeText: string; // This is markdown
  template?: 'classic' | 'modern' | 'creative';
  profilePicture: string | null;
};

const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(
  ({ resumeText, template = 'classic', profilePicture }, ref) => {
    const [htmlContent, setHtmlContent] = useState('');

    useEffect(() => {
        setHtmlContent(converter.makeHtml(resumeText));
    }, [resumeText]);

    const parsedResume = useMemo(() => {
      if (!htmlContent) return { name: '', contactInfo: [], sections: [] };
      return parseResumeText(htmlContent);
    }, [htmlContent]);


    const renderTemplate = () => {
      switch (template) {
        case 'modern':
          return <ResumePreviewModern parsedResume={parsedResume} />;
        case 'creative':
          return <ResumePreviewCreative parsedResume={parsedResume} profilePicture={profilePicture} />;
        case 'classic':
        default:
          return <ResumePreviewClassic parsedResume={parsedResume} />;
      }
    }

    return (
      <div ref={ref} className="bg-background not-prose">
        {renderTemplate()}
      </div>
    );
  }
);

ResumePreview.displayName = 'ResumePreview';

export default ResumePreview;
