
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
        const input = resumePreviewForDownload.current;
        if (!input) return;
    
        setIsDownloading(true);
        try {
            const originalWidth = input.offsetWidth;
            const originalHeight = input.offsetHeight;
            
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
    
            // The A4 aspect ratio
            const a4AspectRatio = pdfWidth / pdfHeight;
    
            // We'll use the PDF width to decide the canvas width
            const canvasWidth = originalWidth;
            // The height of one 'page' in the canvas
            const canvasPageHeight = canvasWidth / a4AspectRatio;
    
            const totalPages = Math.ceil(originalHeight / canvasPageHeight);
    
            for (let i = 0; i < totalPages; i++) {
                const yOffset = -i * canvasPageHeight;
    
                const canvas = await html2canvas(input, {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                    width: canvasWidth,
                    height: canvasPageHeight,
                    y: i * canvasPageHeight,
                    windowWidth: canvasWidth,
                    windowHeight: originalHeight,
                    scrollX: 0,
                    scrollY: yOffset
                });
    
                const imgData = canvas.toDataURL('image/png');
    
                if (i > 0) {
                    pdf.addPage();
                }
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            }
    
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
     <div className="fixed -z-10 -left-[9999px] top-0 w-[210mm]">
        <div ref={resumePreviewForDownload}>
            <ResumePreview resumeText={debouncedResumeText} template={template} profilePicture={profilePicture} />
        </div>
    </div>
    </>
  );
});

AppHeader.displayName = 'AppHeader';

export default AppHeader;
