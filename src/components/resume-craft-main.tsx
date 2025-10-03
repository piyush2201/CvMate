'use client';

import { useState } from 'react';
import EditorPanel from './editor-panel';
import ResumePreview from './resume-preview';
import { Card, CardContent } from './ui/card';
import { templates } from '@/lib/resume-templates';
import { ScrollArea } from './ui/scroll-area';

const defaultResume = templates.find(t => t.id === 'default')?.data ?? '';

const defaultJobDescription = `Job Title: Frontend Engineer

We are looking for a skilled Frontend Engineer to join our dynamic team. The ideal candidate will have a passion for creating beautiful and performant user interfaces.

Responsibilities:
- Develop new user-facing features using React.js
- Build reusable components and front-end libraries for future use
- Translate designs and wireframes into high-quality code
- Optimize components for maximum performance across a vast array of web-capable devices and browsers

Qualifications:
- Strong proficiency in JavaScript, including DOM manipulation and the JavaScript object model
- Thorough understanding of React.js and its core principles
- Experience with popular React.js workflows (such as Flux or Redux)
- Familiarity with newer specifications of EcmaScript
- Experience with data structure libraries (e.g., Immutable.js)
- Knowledge of modern authorization mechanisms, such as JSON Web Token
- Familiarity with modern front-end build pipelines and tools
- Experience with common front-end development tools such as Babel, Webpack, NPM, etc.
- A knack for benchmarking and optimization
- Familiarity with code versioning tools such as Git
`;

export default function ResumeCraftMain() {
  const [resumeText, setResumeText] = useState(defaultResume);
  const [jobDescription, setJobDescription] = useState(defaultJobDescription);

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
          <ScrollArea className="h-full w-full">
            <CardContent className="p-2 sm:p-4 md:p-6">
                <ResumePreview resumeText={resumeText} />
            </CardContent>
          </ScrollArea>
        </Card>
      </div>
    </div>
  );
}
