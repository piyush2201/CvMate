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
  const resumePreviewRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (!resumePreviewRef.current) return;
    setIsDownloading(true);

    try {
      const canvas = await html2canvas(resumePreviewRef.current, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = imgHeight / imgWidth;
      
      let finalImgWidth = pdfWidth;
      let finalImgHeight = pdfWidth * ratio;
      
      if (finalImgHeight > pdfHeight) {
        finalImgHeight = pdfHeight;
        finalImgWidth = pdfHeight / ratio;
      }

      const x = (pdfWidth - finalImgWidth) / 2;
      const y = 0; // Start from top

      pdf.addImage(imgData, 'PNG', x, y, finalImgWidth, finalImgHeight);
      pdf.save('resume.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
      <EditorPanel
        resumeText={resumeText}
        setResumeText={setResumeText}
        jobDescription={jobDescription}
        setJobDescription={setJobDescription}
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
                <ResumePreview resumeText={resumeText} ref={resumePreviewRef} />
            </CardContent>
          </ScrollArea>
        </Card>
      </div>
    </div>
  );
}
