
'use client'

import { useState } from "react";
import AppHeader from "@/components/app-header";
import ResumeCraftMain from "@/components/resume-craft-main";
import { templates } from '@/lib/resume-templates';
import { useDebounce } from "@/hooks/use-debounce";

const defaultTemplate = templates.find(t => t.id === 'default');
const defaultResume = defaultTemplate?.data ?? '';
const defaultJobDescription = defaultTemplate?.jobDescription ?? '';

export default function Home() {
  const [resumeText, setResumeText] = useState(defaultResume);
  const [jobDescription, setJobDescription] = useState(defaultJobDescription);
  const [template, setTemplate] = useState('chronological');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);

  const debouncedResumeText = useDebounce(resumeText, 500);
  const debouncedJobDescription = useDebounce(jobDescription, 500);

  return (
    <div className="flex flex-col h-screen">
      <AppHeader resumeText={resumeText} debouncedResumeText={debouncedResumeText} template={template} profilePicture={profilePicture} />
      <main className="flex-1 overflow-hidden">
        <ResumeCraftMain 
          resumeText={resumeText} 
          setResumeText={setResumeText}
          debouncedResumeText={debouncedResumeText}
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
          debouncedJobDescription={debouncedJobDescription}
          template={template}
          setTemplate={setTemplate}
          profilePicture={profilePicture}
          setProfilePicture={setProfilePicture}
        />
      </main>
    </div>
  );
}
