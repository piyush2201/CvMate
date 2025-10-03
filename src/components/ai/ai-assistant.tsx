'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import KeywordSuggestions from './keyword-suggestions';
import PersonalizedRecs from './personalized-recs';
import AtsScore from './ats-score';
import { Lightbulb, Bot, Award } from 'lucide-react';

type AIAssistantProps = {
  resumeText: string;
  jobDescription: string;
};

export default function AIAssistant({
  resumeText,
  jobDescription,
}: AIAssistantProps) {
  return (
    <Tabs defaultValue="keywords" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="keywords">
          <Lightbulb className="h-4 w-4 mr-2" />
          Keywords
        </TabsTrigger>
        <TabsTrigger value="recommendations">
          <Bot className="h-4 w-4 mr-2" />
          Recommendations
        </TabsTrigger>
        <TabsTrigger value="ats-score">
          <Award className="h-4 w-4 mr-2" />
          ATS Score
        </TabsTrigger>
      </TabsList>
      <TabsContent value="keywords" className="mt-4">
        <KeywordSuggestions resumeText={resumeText} jobDescription={jobDescription} />
      </TabsContent>
      <TabsContent value="recommendations" className="mt-4">
        <PersonalizedRecs resumeText={resumeText} jobDescription={jobDescription} />
      </TabsContent>
      <TabsContent value="ats-score" className="mt-4">
        <AtsScore resumeText={resumeText} jobDescription={jobDescription} />
      </TabsContent>
    </Tabs>
  );
}
