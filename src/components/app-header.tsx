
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
          
          // A4 page dimensions in points (pt)
          const a4Width = 595.28;
          const a4Height = 841.89;

          const canvas = await html2canvas(previewElement, {
            scale: 3, // Use a higher scale for better resolution
            useCORS: true,
            logging: false,
            width: previewElement.offsetWidth,
            height: previewElement.offsetHeight,
            windowWidth: previewElement.scrollWidth,
            windowHeight: previewElement.scrollHeight,
          });
            
          const imgData = canvas.toDataURL('image/png', 1.0);
          
          const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'pt',
            format: 'a4',
          });
      
          const canvasWidth = canvas.width;
          const canvasHeight = canvas.height;
          
          const canvasAspectRatio = canvasWidth / canvasHeight;
          const pageAspectRatio = a4Width / a4Height;
          
          let pdfImgWidth = a4Width;
          let pdfImgHeight = a4Height;

          // Fit content to page, handling both oversized and undersized content
          if (canvasAspectRatio > pageAspectRatio) {
            pdfImgHeight = a4Width / canvasAspectRatio;
          } else {
            pdfImgWidth = a4Height * canvasAspectRatio;
          }
           
          // Center the image on the page
          const x = (a4Width - pdfImgWidth) / 2;
          const y = (a4Height - pdfImgHeight) / 2;

          pdf.addImage(imgData, 'PNG', x, y, pdfImgWidth, pdfImgHeight);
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

     {/* Hidden element for PDF generation */}
     <div className="fixed -z-10 -left-[9999px] top-0 w-[8.27in]">
        <div ref={resumePreviewForDownload}>
            <ResumePreview resumeText={debouncedResumeText} template={template} profilePicture={profilePicture} />
        </div>
    </div>
    </>
  );
});

AppHeader.displayName = 'AppHeader';

export default AppHeader;
