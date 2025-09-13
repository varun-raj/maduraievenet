'use server';

/**
 * @fileOverview AI-powered entry enhancement flow.
 *
 * This file defines a Genkit flow that uses an AI model to enhance user-provided mood log entries.
 * It offers suggestions for grammar correction, rephrasing, and reflective questions.
 *
 * @exports enhanceEntryWithAI - The main function to enhance a mood log entry.
 * @exports EnhanceEntryWithAIInput - The input type for the enhanceEntryWithAI function.
 * @exports EnhanceEntryWithAIOutput - The output type for the enhanceEntryWithAI function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhanceEntryWithAIInputSchema = z.object({
  entryText: z
    .string()
    .describe('The text content of the mood log entry to be enhanced.'),
});
export type EnhanceEntryWithAIInput = z.infer<typeof EnhanceEntryWithAIInputSchema>;

const EnhanceEntryWithAIOutputSchema = z.object({
  enhancedText: z
    .string()
    .describe(
      'The enhanced text content of the mood log entry, including grammar corrections and rephrased sentences.'
    ),
  reflectiveQuestions: z
    .string()
    .describe(
      'AI-generated reflective questions based on the entry to encourage deeper introspection.'
    ),
});
export type EnhanceEntryWithAIOutput = z.infer<typeof EnhanceEntryWithAIOutputSchema>;

export async function enhanceEntryWithAI(input: EnhanceEntryWithAIInput): Promise<EnhanceEntryWithAIOutput> {
  return enhanceEntryWithAIFlow(input);
}

const enhanceEntryWithAIPrompt = ai.definePrompt({
  name: 'enhanceEntryWithAIPrompt',
  input: {schema: EnhanceEntryWithAIInputSchema},
  output: {schema: EnhanceEntryWithAIOutputSchema},
  prompt: `You are an AI assistant designed to enhance mood log entries.

You will receive the text of a mood log entry, and you will provide suggestions for improvements, including grammar correction, rephrasing, and related insights or questions to encourage deeper reflection.

Entry Text: {{{entryText}}}

Enhanced Text: [Insert enhanced version of the entry text here]
Reflective Questions: [Insert AI-generated reflective questions based on the entry here]`,
});

const enhanceEntryWithAIFlow = ai.defineFlow(
  {
    name: 'enhanceEntryWithAIFlow',
    inputSchema: EnhanceEntryWithAIInputSchema,
    outputSchema: EnhanceEntryWithAIOutputSchema,
  },
  async input => {
    const {output} = await enhanceEntryWithAIPrompt(input);
    return output!;
  }
);
