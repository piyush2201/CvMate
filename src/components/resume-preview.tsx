import { useMemo, forwardRef } from 'react';
import { parseResumeText, ParsedResume } from '@/lib/resume-parser-client';
import ResumePreviewClassic from './templates/resume-preview-classic';
import ResumePreviewModern from './templates/resume-preview-modern';
import ResumePreviewCreative from './templates/resume-preview-creative';

type ResumePreviewProps = {
  resumeText: string;
  template?: 'classic' | 'modern' | 'creative';
};

const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(
  ({ resumeText, template = 'classic' }, ref) => {
    const parsedResume = useMemo(() => parseResumeText(resumeText), [resumeText]);

    const renderTemplate = () => {
      switch (template) {
        case 'modern':
          return <ResumePreviewModern parsedResume={parsedResume} />;
        case 'creative':
          return <ResumePreviewCreative parsedResume={parsedResume} />;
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
