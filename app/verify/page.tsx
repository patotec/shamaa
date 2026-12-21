'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, ShieldCheck, ArrowLeft, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function VerifyTicketIndexPage() {
  const [code, setCode] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen bg-[#090C1F] text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#131633] border border-[#2A3166] rounded-3xl p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7 text-amber-400" />
          </div>
          <h1 className="text-2xl font-black tracking-tight">Verify Play Ticket</h1>
          <p className="text-sm text-gray-400">
            Enter the Ticket Code printed on your Shamaa Lottery shop receipt to confirm authenticity, expected draw time, and winning status.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Ticket className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. SHM-8492-XK9"
              className="pl-10 h-12 bg-[#090C1F] border-[#2A3166] text-white uppercase font-mono text-base tracking-wider"
              required
            />
          </div>
          <Button type="submit" className="w-full h-12 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black">
            <Search className="w-4 h-4 mr-2" /> VERIFY TICKET
          </Button>
        </form>

        <div className="text-center pt-2">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Shamaa Lottery
          </Link>
        </div>
      </div>
    </div>
  );
}
