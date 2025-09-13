'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useTransition, useState } from 'react';
import { Sparkles, Loader2, Wand2, CalendarIcon } from 'lucide-react';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const formSchema = z.object({
  mood: z.enum(['happy', 'neutral', 'sad'], {
    required_error: 'Please select a mood.',
  }),
  text: z.string().min(1, {
    message: "Your entry can't be empty.",
  }),
  date: z.date(),
});

type EntryFormProps = {
  onAddEntry: (entry: Omit<MoodEntry, 'id'>) => void;
};

const moodOptions: { value: Mood; label: string; imageId: string }[] = [
    { value: 'happy', label: 'Happy', imageId: 'happy-mood' },
    { value: 'neutral', label: 'Neutral', imageId: 'neutral-mood' },
    { value: 'sad', label: 'Sad', imageId: 'sad-mood' },
  ];

export default function EntryForm({ onAddEntry }: EntryFormProps) {
  const [isEnhancing, startTransition] = useTransition();
  const [enhancement, setEnhancement] = useState<EnhanceEntryWithAIOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      date: new Date(),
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
      date: values.date.toISOString(),
      enhancedText: enhancement?.enhancedText,
      reflectiveQuestions: enhancement?.reflectiveQuestions,
    });
    form.reset();
    setEnhancement(null);
    toast({
      title: 'Entry Saved',
      description: 'Your mood has been logged.',
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>How are you feeling?</CardTitle>
        <CardDescription>Log your mood, write about your day, or select a previous date to make a backdated entry.</CardDescription>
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
                      {moodOptions.map((option) => {
                        const image = PlaceHolderImages.find(img => img.id === option.imageId);
                        return (
                        <FormItem key={option.value}>
                          <FormControl>
                            <RadioGroupItem value={option.value} id={option.value} className="sr-only" />
                          </FormControl>
                          <FormLabel
                            htmlFor={option.value}
                            className="flex flex-col items-center gap-2 cursor-pointer p-2 rounded-lg border-2 border-transparent transition-colors [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10"
                          >
                            {image && <Image src={image.imageUrl} alt={option.label} width={80} height={80} className="rounded-md" data-ai-hint={image.imageHint} />}
                            <span className="text-sm font-medium text-muted-foreground">{option.label}</span>
                          </FormLabel>
                        </FormItem>
                      )})}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage className="text-center" />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col items-center">
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'w-[240px] pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(field.value, 'PPP')
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="center">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date > new Date() || date < new Date('1900-01-01')
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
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
