import { FileText } from 'lucide-react';

const AppHeader = () => {
  return (
    <header className="bg-card border-b shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center h-16">
          <FileText className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold text-foreground ml-3">
            ResumeCraft AI
          </h1>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
