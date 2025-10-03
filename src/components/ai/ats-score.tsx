'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';

type ScoreDetails = {
  completeness: { score: number; found: string[]; missing: string[] };
  keywordMatch: { score: number; matchCount: number; totalKeywords: number };
  length: { score: number; wordCount: number };
};

const getKeywordsFromJD = (text: string): string[] => {
  if (!text) return [];
  // A simple keyword extractor, can be improved
  const commonWords = new Set(['a', 'an', 'the', 'in', 'on', 'for', 'and', 'with', 'to', 'of', 'is', 'our', 'we', 'you', 'your']);
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !commonWords.has(word));
};

const calculateAtsScore = (
  resumeText: string,
  jobDescription: string
): { totalScore: number; details: ScoreDetails } => {
  const details: ScoreDetails = {
    completeness: { score: 0, found: [], missing: [] },
    keywordMatch: { score: 0, matchCount: 0, totalKeywords: 0 },
    length: { score: 0, wordCount: 0 },
  };

  const lowerResume = resumeText.toLowerCase();

  // 1. Completeness Score (40 points)
  const requiredSections = ['summary', 'experience', 'education', 'skills'];
  requiredSections.forEach((section) => {
    if (lowerResume.includes(section)) {
      details.completeness.score += 10;
      details.completeness.found.push(section);
    } else {
      details.completeness.missing.push(section);
    }
  });

  // 2. Keyword Match Score (40 points)
  const jobKeywords = [...new Set(getKeywordsFromJD(jobDescription))];
  details.keywordMatch.totalKeywords = jobKeywords.length;
  if (jobKeywords.length > 0) {
    let matchCount = 0;
    jobKeywords.forEach((keyword) => {
      if (lowerResume.includes(keyword)) {
        matchCount++;
      }
    });
    details.keywordMatch.matchCount = matchCount;
    details.keywordMatch.score = Math.round((matchCount / jobKeywords.length) * 40);
  }

  // 3. Length Score (20 points)
  const wordCount = resumeText.split(/\s+/).length;
  details.length.wordCount = wordCount;
  if (wordCount < 200) details.length.score = 5;
  else if (wordCount <= 400) details.length.score = 15;
  else if (wordCount <= 700) details.length.score = 20;
  else if (wordCount <= 900) details.length.score = 15;
  else details.length.score = 10;

  const totalScore =
    details.completeness.score + details.keywordMatch.score + details.length.score;

  return { totalScore, details };
};


export default function AtsScore({
  resumeText,
  jobDescription,
}: {
  resumeText: string;
  jobDescription: string;
}) {
  const [score, setScore] = useState(0);
  const [details, setDetails] = useState<ScoreDetails | null>(null);
  
  const { totalScore, details: scoreDetails } = useMemo(() => calculateAtsScore(resumeText, jobDescription), [resumeText, jobDescription]);

  useEffect(() => {
    setScore(totalScore);
    setDetails(scoreDetails);
  }, [totalScore, scoreDetails]);

  const scoreColor =
    score > 80 ? '#22c55e' : score > 50 ? '#f59e0b' : '#ef4444';

  const chartData = [{ name: 'ATS Score', value: score, fill: scoreColor }];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Get a simulated Applicant Tracking System (ATS) score to see how your resume might be evaluated by automated systems.
      </p>

      <Card className="bg-secondary/50">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="relative h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  innerRadius="70%"
                  outerRadius="100%"
                  data={chartData}
                  startAngle={90}
                  endAngle={-270}
                >
                  <PolarAngleAxis
                    type="number"
                    domain={[0, 100]}
                    angleAxisId={0}
                    tick={false}
                  />
                  <RadialBar
                    background
                    dataKey="value"
                    cornerRadius={10}
                    angleAxisId={0}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="text-5xl font-bold font-headline" style={{ color: scoreColor }}>
                  {score}
                </span>
                <span className="text-muted-foreground">ATS Score</span>
              </div>
            </div>
            
            {details && <div className="space-y-4">
                <div>
                    <div className="flex justify-between mb-1">
                        <h4 className="font-semibold text-sm">Content Completeness</h4>
                        <span className="text-sm font-medium">{details.completeness.score}/40</span>
                    </div>
                    <Progress value={details.completeness.score * 2.5} />
                    <p className="text-xs text-muted-foreground mt-1">Found: {details.completeness.found.join(', ') || 'None'}</p>
                </div>
                 <div>
                    <div className="flex justify-between mb-1">
                        <h4 className="font-semibold text-sm">Keyword Match</h4>
                        <span className="text-sm font-medium">{details.keywordMatch.score}/40</span>
                    </div>
                    <Progress value={details.keywordMatch.score * 2.5} />
                    <p className="text-xs text-muted-foreground mt-1">{details.keywordMatch.matchCount} of {details.keywordMatch.totalKeywords} keywords matched.</p>
                </div>
                <div>
                    <div className="flex justify-between mb-1">
                        <h4 className="font-semibold text-sm">Resume Length</h4>
                        <span className="text-sm font-medium">{details.length.score}/20</span>
                    </div>
                    <Progress value={details.length.score * 5} />
                    <p className="text-xs text-muted-foreground mt-1">{details.length.wordCount} words.</p>
                </div>
            </div>}

          </div>
        </CardContent>
      </Card>
    </div>
  );
}
