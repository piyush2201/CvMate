'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect } from 'react';
import { getKeywords } from '@/app/actions';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Lightbulb, Loader2 } from 'lucide-react';

const initialState = {
  data: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? <Loader2 className="animate-spin" /> : <Lightbulb />}
      Generate Keywords
    </Button>
  );
}

export default function KeywordSuggestions({
  resumeText,
  jobDescription,
}: {
  resumeText: string;
  jobDescription: string;
}) {
  const [state, formAction] = useActionState(getKeywords, initialState);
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
        Get ATS-friendly keywords based on the job description to improve your resume's visibility.
      </p>
      <form action={formAction}>
        <input type="hidden" name="resumeText" value={resumeText} />
        <input type="hidden" name="jobDescription" value={jobDescription} />
        <SubmitButton />
      </form>
      {state.data && (
        <Card className="bg-secondary/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Suggested Keywords</CardTitle>
            <CardDescription>
              Consider adding these keywords to your resume where relevant.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(state.data as string[]).map((keyword, index) => (
                <Badge key={index} variant="secondary" className="text-base py-1 px-3 bg-primary/10 text-primary-darker hover:bg-primary/20 border border-primary/20">
                  {keyword}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
