'use client';

import type { Dispatch, SetStateAction } from 'react';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FileScan, Bot, Briefcase, Palette, Upload, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from './ui/button';
import { templates } from '@/lib/resume-templates';
import AIAssistant from './ai/ai-assistant';
import { parseResumeAndConvertToMarkdown } from '@/lib/resume-parser';
import { useToast } from '@/hooks/use-toast';


type EditorPanelProps = {
  resumeText: string;
  setResumeText: Dispatch<SetStateAction<string>>;
  jobDescription: string;
  setJobDescription: Dispatch<SetStateAction<string>>;
  template: string;
  setTemplate: Dispatch<SetStateAction<string>>;
};

export default function EditorPanel({
  resumeText,
  setResumeText,
  jobDescription,
  setJobDescription,
  template,
  setTemplate,
}: EditorPanelProps) {
  const [isParsing, setIsParsing] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleRoleChange = (roleId: string) => {
    const selectedRole = templates.find(t => t.id === roleId);
    if (selectedRole) {
      setResumeText(selectedRole.data);
      if (selectedRole.jobDescription) {
        setJobDescription(selectedRole.jobDescription);
      }
    }
  };

  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    toast({
      title: 'Parsing Resume',
      description: 'The AI is analyzing your document. Please wait...',
    });

    try {
      const dataUri = await fileToDataUri(file);
      const markdown = await parseResumeAndConvertToMarkdown({ 
        resumeFile: { dataUri, mimeType: file.type } 
      });
      setResumeText(markdown);
      toast({
        title: 'Parsing Complete',
        description: 'Your resume has been successfully imported and formatted.',
      });
    } catch (error) {
      console.error('File parsing error:', error);
      toast({
        title: 'Error',
        description: 'Could not parse the resume. Please check the file and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsParsing(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <FileScan className="h-6 w-6" />
            Your Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid w-full gap-1.5">
                <Label htmlFor="role-select" className="flex items-center gap-2"><Briefcase className="h-4 w-4"/>Select a Role</Label>
                <Select onValueChange={handleRoleChange} defaultValue="default">
                  <SelectTrigger id="role-select">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map(template => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
               <div className="grid w-full gap-1.5">
                <Label htmlFor="template-select" className="flex items-center gap-2"><Palette className="h-4 w-4"/>Select a Template</Label>
                <Select onValueChange={setTemplate} defaultValue={template}>
                  <SelectTrigger id="template-select">
                    <SelectValue placeholder="Select a template" />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectItem value="classic">Classic Professional</SelectItem>
                     <SelectItem value="modern">Modern & Clean</SelectItem>
                     <SelectItem value="creative">Creative & Bold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
           </div>

           <div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".txt,.md,.pdf,.docx,.jpg,.jpeg,.png"
                disabled={isParsing}
              />
              <Button onClick={triggerFileSelect} disabled={isParsing} variant="outline" className="w-full">
                {isParsing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Parsing with AI...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Parse from File (PDF, DOCX, JPG...)
                  </>
                )}
              </Button>
               <p className="text-xs text-muted-foreground mt-2 text-center">Or paste your content below.</p>
            </div>


          <div className="grid w-full gap-1.5">
            <Label htmlFor="resume-text">Resume Content</Label>
            <Textarea
              id="resume-text"
              placeholder="Paste your resume here or select a role to start..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="min-h-[400px] font-code text-sm"
            />
          </div>
          <div className="grid w-full gap-1.5">
            <Label htmlFor="job-description">Job Description</Label>
            <Textarea
              id="job-description"
              placeholder="The job description for the role you're applying for will appear here."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="min-h-[200px] text-sm"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <Bot className="h-6 w-6" />
            AI Assistant
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AIAssistant resumeText={resumeText} jobDescription={jobDescription} />
        </CardContent>
      </Card>
    </div>
  );
}
