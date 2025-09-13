
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { BookHeart, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [errors, setErrors] = useState<{ email?: string[]; password?: string[] }>({});

  const { signUp, signIn } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleAuth = async (action: 'signIn' | 'signUp') => {
    const validation = loginSchema.safeParse({ email, password });
    if (!validation.success) {
      setErrors(validation.error.flatten().fieldErrors);
      return;
    }
    setErrors({});

    const setLoading = action === 'signIn' ? setIsSigningIn : setIsSigningUp;
    setLoading(true);

    try {
      const authFunction = action === 'signIn' ? signIn : signUp;
      await authFunction(email, password);
      toast({
        title: `Successfully ${action === 'signIn' ? 'signed in' : 'signed up'}!`,
        description: 'You are now being redirected.',
      });
      router.push('/');
    } catch (error) {
      toast({
        title: `Authentication Failed`,
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm mx-4">
        <CardHeader className="items-center">
            <BookHeart className="text-primary size-8 mb-2" />
          <CardTitle className="text-2xl">Welcome to Mood Log</CardTitle>
          <CardDescription>Enter your credentials to continue</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
             {errors.email && <p className="text-xs text-destructive">{errors.email[0]}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
            {errors.password && <p className="text-xs text-destructive">{errors.password[0]}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Button onClick={() => handleAuth('signIn')} disabled={isSigningIn || isSigningUp}>
              {isSigningIn ? <Loader2 className="animate-spin" /> : 'Sign In'}
            </Button>
            <Button variant="outline" onClick={() => handleAuth('signUp')} disabled={isSigningIn || isSigningUp}>
              {isSigningUp ? <Loader2 className="animate-spin" /> : 'Sign Up'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
