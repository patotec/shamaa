import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { DrivingGame } from '@/components/games/DrivingGame';

export default function DrivingPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/games" className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white">Road Runner</h1>
          <p className="text-gray-400 text-sm">Endless 2D car runner – dodge everything!</p>
        </div>
      </div>
      <DrivingGame />
    </div>
  );
}
