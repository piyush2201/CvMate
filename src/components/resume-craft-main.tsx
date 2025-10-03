'use client';

import { useState, useRef } from 'react';
import EditorPanel from './editor-panel';
import ResumePreview from './resume-preview';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { templates } from '@/lib/resume-templates';
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';
import { Download, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const defaultTemplate = templates.find(t => t.id === 'default');
const defaultResume = defaultTemplate?.data ?? '';
const defaultJobDescription = defaultTemplate?.jobDescription ?? '';

export default function ResumeCraftMain() {
  const [resumeText, setResumeText] = useState(defaultResume);
  const [jobDescription, setJobDescription] = useState(defaultJobDescription);
  const [template, setTemplate] = useState('classic');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const resumePreviewRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (!resumePreviewRef.current) return;
    setIsDownloading(true);

    try {
       // Temporarily remove shadow for capture
      const previewElement = resumePreviewRef.current.firstChild as HTMLElement;
      if (previewElement) {
        previewElement.style.boxShadow = 'none';
      }

      const canvas = await html2canvas(resumePreviewForDownload.current, {
        scale: 3, // Increased scale for better quality
        useCORS: true,
        logging: false,
        width: resumePreviewForDownload.current.offsetWidth,
        height: resumePreviewForDownload.current.offsetHeight,
        windowWidth: resumePreviewForDownload.current.scrollWidth,
        windowHeight: resumePreviewForDownload.current.scrollHeight,
      });

       // Restore shadow after capture
      if (previewElement) {
        previewElement.style.boxShadow = '';
      }

      const imgData = canvas.toDataURL('image/png', 1.0);
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasHeight / canvasWidth;
      
      let finalWidth = pdfWidth;
      let finalHeight = pdfWidth * ratio;

      // If the content is taller than one page, we need to handle it.
      // For simplicity, this implementation will scale to fit one page.
      if (finalHeight > pdfHeight) {
          finalHeight = pdfHeight;
          finalWidth = pdfHeight / ratio;
      }
      
      const x = (pdfWidth - finalWidth) / 2;

      pdf.addImage(imgData, 'PNG', x, 0, finalWidth, finalHeight);
      pdf.save('resume.pdf');

    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  // We need a separate ref for the hidden preview for download
  // to ensure it's fully rendered at A4 aspect ratio without scrollbars
  const resumePreviewForDownload = useRef<HTMLDivElement>(null);

  return (
    <>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
      <EditorPanel
        resumeText={resumeText}
        setResumeText={setResumeText}
        jobDescription={jobDescription}
        setJobDescription={setJobDescription}
        template={template}
        setTemplate={setTemplate}
        setProfilePicture={setProfilePicture}
      />
      <div className="md:sticky top-8">
        <Card className="h-auto lg:h-[calc(100vh-6rem)]">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Resume Preview</CardTitle>
              <Button onClick={handleDownload} disabled={isDownloading}>
                {isDownloading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Download />
                )}
                Download PDF
              </Button>
            </div>
          </CardHeader>
          <ScrollArea className="h-full w-full">
            <CardContent className="p-2 sm:p-4 md:p-6">
                <ResumePreview resumeText={resumeText} template={template} profilePicture={profilePicture} ref={resumePreviewRef} />
            </CardContent>
          </ScrollArea>
        </Card>
      </div>
    </div>
    
    {/* Hidden element for PDF generation */}
    <div className="absolute -z-10 -left-[9999px] top-0">
        <div ref={resumePreviewForDownload} style={{ width: '827px' /* A4 width in pixels at 96 DPI */ }}>
            <ResumePreview resumeText={resumeText} template={template} profilePicture={profilePicture} />
        </div>
    </div>
    </>
  );
}
