
import { useMemo, forwardRef, useEffect, useState, useCallback } from 'react';
import { parseResumeText, ParsedResume } from '@/lib/resume-parser-client';
import ResumePreviewClassic from './templates/resume-preview-classic';
import ResumePreviewModern from './templates/resume-preview-modern';
import ResumePreviewCreative from './templates/resume-preview-creative';
import ResumePreviewMinimalist from './templates/resume-preview-minimalist';
import ResumePreviewTechnical from './templates/resume-preview-technical';
import ResumePreviewChronological from './templates/resume-preview-chronological';
import ResumePreviewPiyush from './templates/resume-preview-piyush';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';

type ResumePreviewProps = {
  resumeText: string; // This is html
  template?: 'classic' | 'modern' | 'creative' | 'minimalist' | 'technical' | 'chronological' | 'piyush';
  profilePicture: string | null;
  forceRender?: number;
};

const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(
  ({ resumeText, template = 'classic', profilePicture, forceRender = 0 }, ref) => {
    const [isClient, setIsClient] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    useEffect(() => {
      if (forceRender > 0) {
        setIsAnimating(true);
        const timer = setTimeout(() => setIsAnimating(false), 500); // Animation duration
        return () => clearTimeout(timer);
      }
    }, [forceRender]);

    const parsedResume = useMemo(() => {
      // Only run parser on the client-side
      if (!isClient || !resumeText) {
        return { name: '', contactInfo: [], sections: [] };
      }
      return parseResumeText(resumeText);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resumeText, isClient, forceRender]);

    const handleSectionClick = useCallback((sectionTitle: string) => {
      const editorPanel = document.getElementById('editor-panel');
      if (!editorPanel) return;

      const slug = sectionTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const targetId = `section-${slug}`;
      const targetElement = editorPanel.querySelector(`#${targetId}`);

      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, []);

    const renderTemplate = () => {
      if (!isClient) {
        return <Skeleton className="w-full aspect-[210/297]" />;
      }
      const props = { parsedResume, onSectionClick: handleSectionClick, profilePicture };
      switch (template) {
        case 'modern':
          return <ResumePreviewModern {...props} />;
        case 'creative':
          return <ResumePreviewCreative {...props} />;
        case 'minimalist':
          return <ResumePreviewMinimalist {...props} />;
        case 'technical':
          return <ResumePreviewTechnical {...props} />;
        case 'chronological':
          return <ResumePreviewChronological {...props} />;
        case 'piyush':
          return <ResumePreviewPiyush {...props} />;
        case 'classic':
        default:
          return <ResumePreviewClassic {...props} />;
      }
    }

    return (
      <div
        ref={ref}
        className={cn('bg-background not-prose', isAnimating && 'animate-pulse-once')}
      >
        {renderTemplate()}
      </div>
    );
  }
);

ResumePreview.displayName = 'ResumePreview';

export default ResumePreview;
