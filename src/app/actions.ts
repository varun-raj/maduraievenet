
'use server';

import { enhanceEntryWithAI } from '@/ai/flows/enhance-entry-with-ai';
import type { EnhanceEntryWithAIOutput } from '@/ai/flows/enhance-entry-with-ai';

export async function enhanceEntryAction(
  entryText: string
): Promise<EnhanceEntryWithAIOutput> {
  if (!entryText.trim()) {
    throw new Error('Entry text cannot be empty.');
  }
  try {
    const result = await enhanceEntryWithAI({ entryText });
    return result;
  } catch (error) {
    console.error('AI enhancement failed:', error);
    throw new Error('Failed to get AI enhancement. Please try again.');
  }
}
