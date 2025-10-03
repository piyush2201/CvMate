'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FileScan, Bot, Files, Briefcase } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { templates } from '@/lib/resume-templates';
import AIAssistant from './ai/ai-assistant';

type EditorPanelProps = {
  resumeText: string;
  setResumeText: Dispatch<SetStateAction<string>>;
  jobDescription: string;
  setJobDescription: Dispatch<SetStateAction<string>>;
};

export default function EditorPanel({
  resumeText,
  setResumeText,
  jobDescription,
  setJobDescription,
}: EditorPanelProps) {

  const handleTemplateChange = (templateId: string) => {
    const selectedTemplate = templates.find(t => t.id === templateId);
    if (selectedTemplate) {
      setResumeText(selectedTemplate.data);
      if (selectedTemplate.jobDescription) {
        setJobDescription(selectedTemplate.jobDescription);
      }
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <FileScan className="h-6 w-6" />
            Your Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="grid w-full gap-1.5">
            <Label htmlFor="role-select" className="flex items-center gap-2"><Briefcase className="h-4 w-4"/>Select a Role</Label>
            <Select onValueChange={handleTemplateChange} defaultValue="default">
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
            <Label htmlFor="resume-text">Resume Content</Label>
            <Textarea
              id="resume-text"
              placeholder="Paste your resume here..."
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
