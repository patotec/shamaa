import apiClient from '@/lib/apiClient';
import type { GameScore, GameType } from '@/types';

export async function saveScore(gameType: GameType, score: number): Promise<GameScore> {
  const res = await apiClient.post('/games/', {
    game_type: gameType,
    score: score,
  });
  return res.data;
}

export async function getMyHighScore(gameType: GameType): Promise<number> {
  try {
    const res = await apiClient.get('/games/', {
      params: { mine: '1', game_type: gameType },
    });
    const myScores = (res.data || []).filter((s: any) => s.game_type === gameType);
    if (myScores.length > 0) {
      return Math.max(...myScores.map((s: any) => Number(s.score) || 0));
    }
    return 0;
  } catch {
    return 0;
  }
}

export async function getLeaderboard(gameType: GameType): Promise<GameScore[]> {
  const res = await apiClient.get(`/games/leaderboard/?game_type=${gameType}`);
  return res.data;
}
