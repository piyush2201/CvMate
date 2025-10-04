import { config } from 'dotenv';
config();

import '@/ai/flows/ai-keyword-suggestions.ts';
import '@/ai/flows/personalized-resume-recommendations.ts';
import '@/ai/flows/resume-parser-flow.ts';
import '@/ai/flows/role-based-resume-generator.ts';
