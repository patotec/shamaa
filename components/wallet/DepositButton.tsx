'use client';

import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, CreditCard } from 'lucide-react';
import apiClient from '@/lib/apiClient';
import { toast } from 'sonner';

// Make sure to add NEXT_PUBLIC_STRIPE_PUBLIC_KEY to your .env.local
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY || 'pk_test_placeholder');

export function DepositButton() {
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState('10');

  const handleDeposit = async () => {
    try {
      setLoading(true);
      const res = await apiClient.post('/wallet/create-checkout-session/', {
        amount: amount
      });
      
      const { url } = res.data;
      if (url) {
        window.location.href = url;
      } else {
        toast.error('Failed to initialize payment.');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Payment initialization failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-32">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">$</span>
        <Input 
          type="number" 
          value={amount} 
          onChange={(e) => setAmount(e.target.value)}
          className="pl-7 bg-white/5 border-white/10 text-white"
          min="1"
        />
      </div>
      <Button 
        onClick={handleDeposit} 
        disabled={loading || !amount || Number(amount) <= 0}
        className="bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-medium"
      >
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CreditCard className="w-4 h-4 mr-2" />}
        Deposit
      </Button>
    </div>
  );
}
