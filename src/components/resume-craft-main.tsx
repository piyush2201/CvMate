
'use client';

import type { Dispatch, SetStateAction } from 'react';
import EditorPanel from './editor-panel';
import ResumePreview from './resume-preview';
import { ScrollArea } from './ui/scroll-area';
import AIAssistant from './ai/ai-assistant';
import { Card } from './ui/card';

type ResumeCraftMainProps = {
  resumeText: string;
  setResumeText: Dispatch<SetStateAction<string>>;
  debouncedResumeText: string;
  jobDescription: string;
  setJobDescription: Dispatch<SetStateAction<string>>;
  debouncedJobDescription: string;
  template: string;
  setTemplate: Dispatch<SetStateAction<string>>;
  profilePicture: string | null;
  setProfilePicture: Dispatch<SetStateAction<string | null>>;
};

export default function ResumeCraftMain({
  resumeText,
  setResumeText,
  debouncedResumeText,
  jobDescription,
  setJobDescription,
  debouncedJobDescription,
  template,
  setTemplate,
  profilePicture,
  setProfilePicture,
}: ResumeCraftMainProps) {

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start h-full">
      <ScrollArea className="h-full rounded-md border">
        <div className="p-4">
          <EditorPanel
            resumeText={resumeText}
            setResumeText={setResumeText}
            jobDescription={jobDescription}
            setJobDescription={setJobDescription}
            template={template}
            setTemplate={setTemplate}
            setProfilePicture={setProfilePicture}
          />
        </div>
      </ScrollArea>
      <ScrollArea className="h-full">
        <div className="space-y-8">
            <Card className="p-4">
                 <AIAssistant resumeText={debouncedResumeText} jobDescription={debouncedJobDescription} />
            </Card>
            <Card className="border">
                <div className="p-4 bg-white">
                    <ResumePreview
                        resumeText={debouncedResumeText}
                        template={template}
                        profilePicture={profilePicture}
                    />
                </div>
            </Card>
        </div>
      </ScrollArea>
    </div>
  );
}
