import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AviatorGame } from '@/components/games/AviatorGame';

export default function AviatorPage() {
  return (
    <div className="space-y-6 pb-8">
      <Link
        href="/games"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Mini Games
      </Link>
      <AviatorGame />
    </div>
  );
}
