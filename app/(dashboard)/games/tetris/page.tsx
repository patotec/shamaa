import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { TetrisGame } from '@/components/games/TetrisGame';

export default function TetrisPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/games" className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-white">Block Blaster</h1>
          <p className="text-gray-400 text-sm">Classic Tetris-style puzzle game</p>
        </div>
      </div>
      <TetrisGame />
    </div>
  );
}
