'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect } from 'react';
import { getRecommendations } from '@/app/actions';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { useToast } from '@/hooks/use-toast';
import { Bot, CheckCircle, Loader2 } from 'lucide-react';

const initialState = {
  data: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? <Loader2 className="animate-spin" /> : <Bot />}
      Get Recommendations
    </Button>
  );
}

export default function PersonalizedRecs({
  resumeText,
  jobDescription,
}: {
  resumeText: string;
  jobDescription: string;
}) {
  const [state, formAction] = useActionState(getRecommendations, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error) {
       const errorMsg = typeof state.error === 'string' ? state.error : 'An unexpected error occurred.';
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive',
      });
    }
  }, [state, toast]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Receive personalized, AI-powered advice to enhance your resume's content, structure, and impact.
      </p>
      <form action={formAction}>
        <input type="hidden" name="resumeText" value={resumeText} />
        <input type="hidden" name="jobDescription" value={jobDescription} />
        <SubmitButton />
      </form>
      {state.data && (
        <Card className="bg-secondary/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Improvement Suggestions</CardTitle>
            <CardDescription>
              Here are some AI-generated tips to make your resume even better.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {(state.data as string[]).map((rec, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
