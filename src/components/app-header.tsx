
'use client'

import { Download, FileText, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { useRef, useState, memo } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import ResumePreview from './resume-preview';

type AppHeaderProps = {
    resumeText: string;
    debouncedResumeText: string;
    template: string;
    profilePicture: string | null;
}

const AppHeader = memo(({ resumeText, debouncedResumeText, template, profilePicture }: AppHeaderProps) => {
    const resumePreviewForDownload = useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = async () => {
        if (!resumePreviewForDownload.current) return;
        setIsDownloading(true);
    
        // Add a small delay to allow the DOM to update with new content
        await new Promise(resolve => setTimeout(resolve, 100));
      
        try {
          const previewElement = resumePreviewForDownload.current;
          
          const canvas = await html2canvas(previewElement, {
            scale: 2,
            useCORS: true,
            logging: false,
          });
            
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          
          const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4',
          });
      
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = pdf.internal.pageSize.getHeight();
          
          const imgWidth = canvas.width;
          const imgHeight = canvas.height;
          
          const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
          const imgX = (pdfWidth - imgWidth * ratio) / 2;
          const imgY = 0;
      
          pdf.addImage(imgData, 'JPEG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
          pdf.save('resume.pdf');
      
        } catch (error) {
          console.error('Error generating PDF:', error);
        } finally {
          setIsDownloading(false);
        }
      };


  return (
    <>
    <header className="bg-card border-b shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold text-foreground ml-3">
              CvMate
            </h1>
          </div>
          <div className="flex items-center gap-2">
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
      </div>
    </header>

     {/* Hidden element for PDF generation, sized to A4 aspect ratio */}
     <div className="fixed -z-10 -left-[9999px] top-0" style={{ width: '827px', overflow: 'visible' }}>
        <div ref={resumePreviewForDownload}>
            <ResumePreview resumeText={debouncedResumeText} template={template} profilePicture={profilePicture} />
        </div>
    </div>
    </>
  );
});

AppHeader.displayName = 'AppHeader';

export default AppHeader;
