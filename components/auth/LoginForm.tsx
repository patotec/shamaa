'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader as Loader2, Mail, Lock } from 'lucide-react';
import apiClient from '@/lib/apiClient';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { login } = useAuth();

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/token/', {
        username: data.email,
        password: data.password,
      });
      await login({ access: res.data.access, refresh: res.data.refresh });
      toast.success('Welcome back!');
      router.push('/play');
    } catch (err: any) {
      const message = err.response?.data?.detail || 'Login failed. Check your credentials.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="flex flex-col items-center mb-8">
        <Link href="/">
          <Image 
            src="/images/shamaa-logo.png" 
            alt="Shamaa Lottery" 
            width={200} 
            height={70} 
            className="h-16 w-auto object-contain mb-4 hover:scale-105 transition-transform" 
            priority
          />
        </Link>
        <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
        <p className="text-gray-400 mt-1">Sign in to Shamaa Lottery</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-gray-300">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-yellow-500 focus:ring-yellow-500/20"
              {...register('email')}
            />
          </div>
          {errors.email && <p className="text-red-400 text-sm">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-gray-300">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-yellow-500 focus:ring-yellow-500/20"
              {...register('password')}
            />
          </div>
          {errors.password && <p className="text-red-400 text-sm">{errors.password.message}</p>}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black font-bold h-12 text-base shadow-lg shadow-yellow-500/30 transition-all"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
        </Button>
      </form>

      <p className="text-center text-gray-500 mt-6">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="text-yellow-400 hover:text-yellow-300 font-medium">
          Create one
        </Link>
      </p>
    </div>
  );
}
