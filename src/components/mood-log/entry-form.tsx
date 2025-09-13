'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useTransition, useState } from 'react';
import { Smile, Meh, Frown, Sparkles, Loader2, Wand2 } from 'lucide-react';
import type { EnhanceEntryWithAIOutput } from '@/ai/flows/enhance-entry-with-ai';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Mood, MoodEntry } from '@/lib/types';
import { enhanceEntryAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const formSchema = z.object({
  mood: z.enum(['happy', 'neutral', 'sad'], {
    required_error: 'Please select a mood.',
  }),
  text: z.string().min(1, {
    message: "Your entry can't be empty.",
  }),
});

type EntryFormProps = {
  onAddEntry: (entry: Omit<MoodEntry, 'id' | 'date'>) => void;
};

const moodOptions: { value: Mood; label: string; icon: React.ReactNode }[] = [
  { value: 'happy', label: 'Happy', icon: <Smile className="size-10 sm:size-12" /> },
  { value: 'neutral', label: 'Neutral', icon: <Meh className="size-10 sm:size-12" /> },
  { value: 'sad', label: 'Sad', icon: <Frown className="size-10 sm:size-12" /> },
];

export default function EntryForm({ onAddEntry }: EntryFormProps) {
  const [isEnhancing, startTransition] = useTransition();
  const [enhancement, setEnhancement] = useState<EnhanceEntryWithAIOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
    },
  });

  const handleEnhance = () => {
    const entryText = form.getValues('text');
    if (!entryText.trim()) {
      toast({
        title: 'Cannot Enhance',
        description: 'Please write something in your entry before using the AI tool.',
        variant: 'destructive',
      });
      return;
    }
    startTransition(async () => {
      try {
        const result = await enhanceEntryAction(entryText);
        setEnhancement(result);
      } catch (error) {
        toast({
          title: 'Enhancement Failed',
          description: error instanceof Error ? error.message : 'An unknown error occurred.',
          variant: 'destructive',
        });
      }
    });
  };

  const useEnhancedText = () => {
    if (enhancement) {
      form.setValue('text', enhancement.enhancedText);
      setEnhancement(null);
    }
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    onAddEntry({
      mood: values.mood as Mood,
      text: values.text,
      enhancedText: enhancement?.enhancedText,
      reflectiveQuestions: enhancement?.reflectiveQuestions,
    });
    form.reset();
    setEnhancement(null);
    toast({
      title: 'Entry Saved',
      description: 'Your mood for today has been logged.',
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>How are you feeling today?</CardTitle>
        <CardDescription>Select a mood and write about your day.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="mood"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex justify-center gap-4 sm:gap-8"
                    >
                      {moodOptions.map((option) => (
                        <FormItem key={option.value}>
                          <FormControl>
                            <RadioGroupItem value={option.value} id={option.value} className="sr-only" />
                          </FormControl>
                          <FormLabel
                            htmlFor={option.value}
                            className="flex flex-col items-center gap-2 cursor-pointer text-muted-foreground hover:text-primary transition-colors [&:has([data-state=checked])]:text-primary"
                          >
                            {option.icon}
                            <span className="text-sm font-medium">{option.label}</span>
                          </FormLabel>
                        </FormItem>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage className="text-center" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Your entry</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write about your day, your thoughts, or anything on your mind..."
                      className="resize-none min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-col sm:flex-row gap-2 justify-between">
              <Button type="button" variant="outline" onClick={handleEnhance} disabled={isEnhancing}>
                {isEnhancing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Enhance with AI
              </Button>
              <Button type="submit">Save Entry</Button>
            </div>
          </form>
        </Form>
        {isEnhancing && (
            <div className="mt-4 flex items-center justify-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                AI is thinking...
            </div>
        )}
        {enhancement && (
          <Alert className="mt-6">
            <Wand2 className="h-4 w-4" />
            <AlertTitle>AI Suggestions</AlertTitle>
            <AlertDescription className="space-y-4">
              <div>
                <h4 className="font-semibold mt-2">Suggested Improvement:</h4>
                <p className="italic text-foreground/80">{enhancement.enhancedText}</p>
                <Button variant="link" className="p-0 h-auto" onClick={useEnhancedText}>Use this text</Button>
              </div>
              <div>
                <h4 className="font-semibold">Questions for Reflection:</h4>
                <p className="italic text-foreground/80">{enhancement.reflectiveQuestions}</p>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
