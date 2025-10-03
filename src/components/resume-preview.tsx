import { useMemo, forwardRef, useEffect, useState } from 'react';
import { parseResumeText, ParsedResume } from '@/lib/resume-parser-client';
import ResumePreviewClassic from './templates/resume-preview-classic';
import ResumePreviewModern from './templates/resume-preview-modern';
import ResumePreviewCreative from './templates/resume-preview-creative';
import ResumePreviewMinimalist from './templates/resume-preview-minimalist';
import ResumePreviewTechnical from './templates/resume-preview-technical';
import ResumePreviewChronological from './templates/resume-preview-chronological';
import { Skeleton } from './ui/skeleton';

type ResumePreviewProps = {
  resumeText: string; // This is markdown
  template?: 'classic' | 'modern' | 'creative' | 'minimalist' | 'technical' | 'chronological';
  profilePicture: string | null;
  forceRender?: number;
};

const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(
  ({ resumeText, template = 'classic', profilePicture, forceRender = 0 }, ref) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    const parsedResume = useMemo(() => {
      // Only run parser on the client-side
      if (!isClient || !resumeText) {
        return { name: '', contactInfo: [], sections: [] };
      }
      return parseResumeText(resumeText);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resumeText, isClient, forceRender]);


    const renderTemplate = () => {
      if (!isClient) {
        return <Skeleton className="w-full aspect-[210/297]" />;
      }
      switch (template) {
        case 'modern':
          return <ResumePreviewModern parsedResume={parsedResume} />;
        case 'creative':
          return <ResumePreviewCreative parsedResume={parsedResume} profilePicture={profilePicture} />;
        case 'minimalist':
          return <ResumePreviewMinimalist parsedResume={parsedResume} />;
        case 'technical':
          return <ResumePreviewTechnical parsedResume={parsedResume} profilePicture={profilePicture} />;
        case 'chronological':
          return <ResumePreviewChronological parsedResume={parsedResume} />;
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
