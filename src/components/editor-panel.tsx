
'use client';

import type { Dispatch, SetStateAction } from 'react';
import React from 'react';
import { useActionState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { FileScan, Bot, Briefcase, Palette, Upload, Loader2, User, X, Wand2, BookOpen, ChevronsUpDown } from 'lucide-react';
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
import RichTextEditor from './rich-text-editor';
import { generateResumeForRoleAction } from '@/app/actions';
import { useFormStatus } from 'react-dom';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';


type EditorPanelProps = {
  resumeText: string;
  setResumeText: Dispatch<SetStateAction<string>>;
  jobDescription: string;
  setJobDescription: Dispatch<SetStateAction<string>>;
  template: string;
  setTemplate: Dispatch<SetStateAction<string>>;
  setProfilePicture: Dispatch<SetStateAction<string | null>>;
};

const templatesWithPhoto = ['creative', 'technical'];

const initialState = {
  data: null,
  error: null,
};

function GenerateButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="animate-spin" /> : <><Wand2 className="mr-2 h-4 w-4" /> Generate with AI</>}
    </Button>
  );
}

export default function EditorPanel({
  resumeText,
  setResumeText,
  jobDescription,
  setJobDescription,
  template,
  setTemplate,
  setProfilePicture,
}: EditorPanelProps) {
  const [isParsing, setIsParsing] = React.useState(false);
  const [selectedRole, setSelectedRole] = React.useState('default');
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const photoInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [state, formAction] = useActionState(generateResumeForRoleAction, initialState);

  useEffect(() => {
    if (state.error) {
      const errorMsg = typeof state.error === 'string' ? state.error : 'An unexpected error occurred.';
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive',
      });
    }
    if (state.data) {
      setResumeText(state.data);
      setJobDescription(''); // Clear job description as it's not relevant for generated resume
      toast({
        title: 'Resume Generated',
        description: 'The AI has crafted a new resume for you.',
      });
    }
  }, [state, toast, setResumeText, setJobDescription]);

  const showPhotoButtons = templatesWithPhoto.includes(template);

  const handleRoleChange = (roleId: string) => {
    setSelectedRole(roleId);
    if (roleId !== 'other') {
        const selectedRoleTemplate = templates.find(t => t.id === roleId);
        if (selectedRoleTemplate) {
            setResumeText(selectedRoleTemplate.data);
            if (selectedRoleTemplate.jobDescription) {
                setJobDescription(selectedRoleTemplate.jobDescription);
            }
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

  const handleResumeFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    toast({
      title: 'Parsing Resume',
      description: 'The AI is analyzing your document. Please wait...',
    });

    try {
      const markdown = await parseResumeAndConvertToMarkdown({ 
        resumeFile: { dataUri: await fileToDataUri(file), mimeType: file.type } 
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

  const handlePhotoFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const dataUri = await fileToDataUri(file);
      setProfilePicture(dataUri);
      toast({
        title: 'Photo Uploaded',
        description: 'Your profile picture has been updated.',
      });
    } catch (error) {
       toast({
        title: 'Error',
        description: 'Could not upload the photo. Please try again.',
        variant: 'destructive',
      });
    } finally {
        if (photoInputRef.current) {
            photoInputRef.current.value = '';
        }
    }
  };

  const handleRemovePhoto = () => {
    setProfilePicture(null);
    toast({
      title: 'Photo Removed',
      description: 'Your profile picture has been removed.',
    });
  };

  const triggerFileSelect = () => fileInputRef.current?.click();
  const triggerPhotoSelect = () => photoInputRef.current?.click();

  return (
    <div className="space-y-4" id="editor-panel">
        <Accordion type="multiple" defaultValue={['start', 'content', 'ai']} className="w-full">
            <AccordionItem value="start">
                <AccordionTrigger className="text-lg font-headline px-4">
                    <div className="flex items-center gap-2">
                        <FileScan className="h-6 w-6" /> Start Here
                    </div>
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0 bg-secondary/30">
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="grid w-full gap-1.5">
                                <Label htmlFor="role-select" className="flex items-center gap-2"><Briefcase className="h-4 w-4"/>Select a Role</Label>
                                <Select onValueChange={handleRoleChange} value={selectedRole}>
                                    <SelectTrigger id="role-select">
                                    <SelectValue placeholder="Select a role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                    {templates.filter(t => t.id !== 'piyushs-resume' && t.id !== 'cse-template').map(template => (
                                        <SelectItem key={template.id} value={template.id}>
                                        {template.name}
                                        </SelectItem>
                                    ))}
                                    <SelectItem value="other">Other...</SelectItem>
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
                                        <SelectItem value="minimalist">Minimalist</SelectItem>
                                        <SelectItem value="technical">Technical</SelectItem>
                                        <SelectItem value="chronological">Chronological</SelectItem>
                                        <SelectItem value="piyush">Piyush's Resume</SelectItem>
                                        <SelectItem value="cse-template">CSE Template</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {selectedRole === 'other' && (
                            <Card className="bg-secondary/50 p-4">
                                <form action={formAction} className="space-y-4">
                                    <div className="grid w-full gap-1.5">
                                        <Label htmlFor="custom-role">Enter Job Title</Label>
                                        <Input id="custom-role" name="jobTitle" placeholder="e.g., 'Data Scientist'" />
                                    </div>
                                    <GenerateButton />
                                </form>
                            </Card>
                        )}

                        <div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {showPhotoButtons && (
                                <>
                                    <input
                                        type="file"
                                        ref={photoInputRef}
                                        onChange={handlePhotoFileChange}
                                        className="hidden"
                                        accept="image/png, image/jpeg, image/jpg"
                                    />
                                    <Button onClick={triggerPhotoSelect} variant="outline" className="sm:col-span-1">
                                        <User className="mr-2 h-4 w-4" />
                                        Upload Photo
                                    </Button>
                                    <Button onClick={handleRemovePhoto} variant="outline" className="sm:col-span-1">
                                        <X className="mr-2 h-4 w-4" />
                                        Remove Photo
                                    </Button>
                                </>
                                )}

                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleResumeFileChange}
                                    className="hidden"
                                    accept=".txt,.md,.pdf,.docx,.jpg,.jpeg,.png"
                                    disabled={isParsing}
                                />
                                <Button onClick={triggerFileSelect} disabled={isParsing} variant="outline" className="sm:col-span-1">
                                    {isParsing ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Parsing...
                                    </>
                                    ) : (
                                    <>
                                        <Upload className="mr-2 h-4 w-4" />
                                        Parse from File
                                    </>
                                    )}
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2 text-center">Or edit the content below.</p>
                        </div>
                    </div>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="content">
                 <AccordionTrigger className="text-lg font-headline px-4">
                    <div className="flex items-center gap-2">
                        <BookOpen className="h-6 w-6" /> Content
                    </div>
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0 bg-secondary/30">
                    <div className="space-y-6">
                        <div className="grid w-full gap-1.5">
                            <Label htmlFor="resume-text">Resume Content</Label>
                            <RichTextEditor
                            content={resumeText}
                            onChange={setResumeText}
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
                    </div>
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="ai">
                <AccordionTrigger className="text-lg font-headline px-4">
                    <div className="flex items-center gap-2">
                        <Bot className="h-6 w-6" /> AI Assistant
                    </div>
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0 bg-secondary/30">
                    <AIAssistant resumeText={resumeText} jobDescription={jobDescription} />
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    </div>
  );
}
