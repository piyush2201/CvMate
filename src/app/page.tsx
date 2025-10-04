
'use client'

import { useState } from "react";
import AppHeader from "@/components/app-header";
import ResumeCraftMain from "@/components/resume-craft-main";
import { templates } from '@/lib/resume-templates';

const defaultTemplate = templates.find(t => t.id === 'default');
const defaultResume = defaultTemplate?.data ?? '';
const defaultJobDescription = defaultTemplate?.jobDescription ?? '';

export default function Home() {
  const [resumeText, setResumeText] = useState(defaultResume);
  const [jobDescription, setJobDescription] = useState(defaultJobDescription);
  const [template, setTemplate] = useState('chronological');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-screen">
      <AppHeader resumeText={resumeText} template={template} profilePicture={profilePicture} />
      <main className="flex-1 overflow-hidden">
        <ResumeCraftMain 
          resumeText={resumeText} 
          setResumeText={setResumeText}
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
          template={template}
          setTemplate={setTemplate}
          profilePicture={profilePicture}
          setProfilePicture={setProfilePicture}
        />
      </main>
    </div>
  );
}
