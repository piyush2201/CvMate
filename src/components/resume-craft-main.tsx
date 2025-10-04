
'use client';

import { useState, useRef, useCallback } from 'react';
import EditorPanel from './editor-panel';
import ResumePreview from './resume-preview';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { templates } from '@/lib/resume-templates';
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';
import { Download, Loader2, RefreshCw } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const defaultTemplate = templates.find(t => t.id === 'default');
const defaultResume = defaultTemplate?.data ?? '';
const defaultJobDescription = defaultTemplate?.jobDescription ?? '';

export default function ResumeCraftMain() {
  const [resumeText, setResumeText] = useState(defaultResume);
  const [jobDescription, setJobDescription] = useState(defaultJobDescription);
  const [template, setTemplate] = useState('chronological');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const resumePreviewRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const [forceRender, setForceRender] = useState(0);

  const handleReload = () => {
    setForceRender(prev => prev + 1);
  };

  const handleDownload = async () => {
    if (!resumePreviewForDownload.current) return;
    setIsDownloading(true);
  
    try {
      const previewElement = resumePreviewForDownload.current;
      const originalBoxShadow = (previewElement.firstChild as HTMLElement)?.style.boxShadow;
      
      // Temporarily remove shadow for capture
      if (previewElement.firstChild as HTMLElement) {
        (previewElement.firstChild as HTMLElement).style.boxShadow = 'none';
      }
      
      const canvas = await html2canvas(previewElement, {
        scale: 3, // Higher scale for better quality
        useCORS: true,
        logging: false,
        width: previewElement.offsetWidth,
        height: previewElement.offsetHeight,
        windowWidth: previewElement.scrollWidth,
        windowHeight: previewElement.scrollHeight,
      });
  
      // Restore shadow after capture
      if (previewElement.firstChild as HTMLElement) {
        (previewElement.firstChild as HTMLElement).style.boxShadow = originalBoxShadow;
      }
  
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });
  
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const canvasAspectRatio = canvasWidth / canvasHeight;
      const pdfAspectRatio = pdfWidth / pdfHeight;

      let finalWidth, finalHeight;

      if (canvasAspectRatio > pdfAspectRatio) {
          finalWidth = pdfWidth;
          finalHeight = pdfWidth / canvasAspectRatio;
      } else {
          finalHeight = pdfHeight;
          finalWidth = pdfHeight * canvasAspectRatio;
      }

      const x = (pdfWidth - finalWidth) / 2;
      const y = 0; // Top alignment
  
      pdf.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight);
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
            <div className="flex justify-between items-center gap-2">
              <CardTitle>Resume Preview</CardTitle>
              <div className="flex items-center gap-2">
                 <Button onClick={handleReload} variant="outline" size="icon">
                    <RefreshCw className="h-4 w-4" />
                    <span className="sr-only">Reload Preview</span>
                 </Button>
                <Button onClick={handleDownload} disabled={isDownloading}>
                  {isDownloading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Download />
                  )}
                  Download PDF
                </Button>
              </div>
            </div>
          </CardHeader>
          <ScrollArea className="h-full w-full">
            <CardContent className="p-2 sm:p-4 md:p-6">
                <ResumePreview forceRender={forceRender} resumeText={resumeText} template={template} profilePicture={profilePicture} ref={resumePreviewRef} />
            </CardContent>
          </ScrollArea>
        </Card>
      </div>
    </div>
    
    {/* Hidden element for PDF generation, sized to A4 aspect ratio */}
    <div className="absolute -z-10 -left-[9999px] top-0" style={{ width: '827px' /* A4 width at 96 DPI */ }}>
      <div ref={resumePreviewForDownload}>
        <ResumePreview resumeText={resumeText} template={template} profilePicture={profilePicture} />
      </div>
    </div>
    </>
  );
}
