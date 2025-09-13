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
import { Separator } from '@/components/ui/separator';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48px" height="48px" {...props}><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.06-6.06C9.839,11.556,8.241,15.011,8.021,18.816H2v-3.042C2.659,14.238,4.193,12.639,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C44.437,36.212,48,30.41,48,24C48,22.898,47.87,21.797,47.611,20.758L43.611,20.083z"/></svg>
  );

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const [errors, setErrors] = useState<{ email?: string[]; password?: string[] }>({});

  const { signUp, signIn, signInWithGoogle } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleEmailAuth = async (action: 'signIn' | 'signUp') => {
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

  const handleGoogleSignIn = async () => {
    setIsGoogleSigningIn(true);
    try {
      await signInWithGoogle();
      toast({
        title: 'Successfully signed in with Google!',
        description: 'You are now being redirected.',
      });
      router.push('/');
    } catch (error) {
      toast({
        title: 'Google Sign-In Failed',
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsGoogleSigningIn(false);
    }
  }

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
              disabled={isGoogleSigningIn}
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
              disabled={isGoogleSigningIn}
            />
            {errors.password && <p className="text-xs text-destructive">{errors.password[0]}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Button onClick={() => handleEmailAuth('signIn')} disabled={isSigningIn || isSigningUp || isGoogleSigningIn}>
              {isSigningIn ? <Loader2 className="animate-spin" /> : 'Sign In'}
            </Button>
            <Button variant="outline" onClick={() => handleEmailAuth('signUp')} disabled={isSigningIn || isSigningUp || isGoogleSigningIn}>
              {isSigningUp ? <Loader2 className="animate-spin" /> : 'Sign Up'}
            </Button>
          </div>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>
          <Button variant="outline" onClick={handleGoogleSignIn} disabled={isSigningIn || isSigningUp || isGoogleSigningIn}>
            {isGoogleSigningIn ? <Loader2 className="animate-spin" /> : <GoogleIcon className="mr-2 h-4 w-4" />}
            Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
