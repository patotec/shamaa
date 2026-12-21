'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader as Loader2, Mail, Lock, User, Phone, MapPin, Trophy } from 'lucide-react';
import apiClient from '@/lib/apiClient';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT – Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

const schema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid phone number required'),
  country: z.string().min(2, 'Country is required'),
  state_city: z.string().min(2, 'State/City is required'),
  password: z.string().min(10, 'Minimum 10 characters'),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: "Passwords don't match",
  path: ['confirm_password'],
});

type FormData = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [country, setCountry] = useState('Nigeria');

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { country: 'Nigeria' },
  });

  const { login } = useAuth();

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await apiClient.post('/users/', {
        username: data.email,
        email: data.email,
        password: data.password,
        first_name: data.full_name.split(' ')[0],
        last_name: data.full_name.split(' ').slice(1).join(' '),
        phone: data.phone,
        country: data.country,
        state_city: data.state_city,
        role: 'user'
      });

      const tokenRes = await apiClient.post('/auth/token/', {
        username: data.email,
        password: data.password,
      });

      await login({ access: tokenRes.data.access, refresh: tokenRes.data.refresh });

      toast.success('Account created! Welcome to Shamaa!');
      router.push('/play');
    } catch (err: any) {
      // Surface the actual server-side validation error. DRF returns
      // {field: [messages]}; password/length rules are the most common reject,
      // so fall back through the likely fields rather than a generic message.
      const data = err.response?.data;
      const firstError =
        data?.password?.[0] ||
        data?.username?.[0] ||
        data?.email?.[0] ||
        data?.detail ||
        (typeof data === 'object' && data ? (Object.values(data)[0] as any)?.[0] : null) ||
        'Registration failed';
      toast.error(firstError);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-yellow-500 focus:ring-yellow-500/20';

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
        <h1 className="text-3xl font-bold text-white">Create Account</h1>
        <p className="text-gray-400 mt-1">Join Shamaa Lottery today</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label className="text-gray-300">Full Name</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input placeholder="John Doe" className={`pl-10 ${inputClass}`} {...register('full_name')} />
          </div>
          {errors.full_name && <p className="text-red-400 text-sm">{errors.full_name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label className="text-gray-300">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input type="email" placeholder="you@example.com" className={`pl-10 ${inputClass}`} {...register('email')} />
          </div>
          {errors.email && <p className="text-red-400 text-sm">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label className="text-gray-300">Phone Number</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input type="tel" placeholder="+234 800 000 0000" className={`pl-10 ${inputClass}`} {...register('phone')} />
          </div>
          {errors.phone && <p className="text-red-400 text-sm">{errors.phone.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label className="text-gray-300">Country</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 z-10" />
              <select
                className={`pl-10 flex h-10 w-full rounded-md border px-3 py-2 text-sm ${inputClass} appearance-none cursor-pointer`}
                {...register('country')}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setValue('country', e.target.value);
                  setValue('state_city', '');
                }}
              >
                <option value="Nigeria" className="bg-gray-900">Nigeria</option>
                <option value="Ghana" className="bg-gray-900">Ghana</option>
                <option value="Kenya" className="bg-gray-900">Kenya</option>
                <option value="South Africa" className="bg-gray-900">South Africa</option>
                <option value="Other" className="bg-gray-900">Other</option>
              </select>
            </div>
            {errors.country && <p className="text-red-400 text-sm">{errors.country.message}</p>}
          </div>

          <div className="space-y-2">
            <Label className="text-gray-300">State / City</Label>
            {country === 'Nigeria' ? (
              <select
                className={`flex h-10 w-full rounded-md border px-3 py-2 text-sm ${inputClass} appearance-none cursor-pointer`}
                {...register('state_city')}
              >
                <option value="" className="bg-gray-900">Select state</option>
                {NIGERIAN_STATES.map((s) => (
                  <option key={s} value={s} className="bg-gray-900">{s}</option>
                ))}
              </select>
            ) : (
              <Input placeholder="Your city" className={inputClass} {...register('state_city')} />
            )}
            {errors.state_city && <p className="text-red-400 text-sm">{errors.state_city.message}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-gray-300">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input type="password" placeholder="••••••••" className={`pl-10 ${inputClass}`} {...register('password')} />
          </div>
          {errors.password && <p className="text-red-400 text-sm">{errors.password.message}</p>}
        </div>

        <div className="space-y-2">
          <Label className="text-gray-300">Confirm Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input type="password" placeholder="••••••••" className={`pl-10 ${inputClass}`} {...register('confirm_password')} />
          </div>
          {errors.confirm_password && <p className="text-red-400 text-sm">{errors.confirm_password.message}</p>}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black font-bold h-12 text-base shadow-lg shadow-yellow-500/30 transition-all mt-2"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
        </Button>
      </form>

      <p className="text-center text-gray-500 mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-yellow-400 hover:text-yellow-300 font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}
