'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import KeywordSuggestions from './ai/keyword-suggestions';
import PersonalizedRecs from './ai/personalized-recs';
import AtsScore from './ai/ats-score';
import { Lightbulb, FileScan, Bot, Award, Files } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { templates } from '@/lib/resume-templates';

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
            <Label htmlFor="template-select" className="flex items-center gap-2"><Files className="h-4 w-4"/>Resume Template</Label>
            <Select onValueChange={handleTemplateChange} defaultValue="default">
              <SelectTrigger id="template-select">
                <SelectValue placeholder="Select a template" />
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
              placeholder="Paste the job description here..."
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
            AI Assistant & Analyzer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="font-semibold text-base">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  AI Keyword Suggestions
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <KeywordSuggestions resumeText={resumeText} jobDescription={jobDescription} />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger className="font-semibold text-base">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  Personalized Recommendations
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <PersonalizedRecs resumeText={resumeText} jobDescription={jobDescription} />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger className="font-semibold text-base">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  ATS Score Checker
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <AtsScore resumeText={resumeText} jobDescription={jobDescription} />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
