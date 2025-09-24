import { config } from 'dotenv';
config();

import '@/ai/flows/provide-crop-advice-via-chatbot.ts';
import '@/ai/flows/generate-soil-recommendations.ts';
import '@/ai/flows/detect-crop-pests-and-diseases.ts';
import '@/ai/flows/get-government-schemes.ts';
import '@/ai/flows/get-market-price-analysis.ts';
import '@/ai/flows/get-crop-details.ts';
