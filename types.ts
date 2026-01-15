
export enum Relation {
  HIGHER = 'HIGHER',
  LOWER = 'LOWER',
  EQUAL = 'EQUAL'
}

export interface Challenge {
  freqA: number;
  freqB: number;
  correctRelation: Relation;
}

export interface GameState {
  level: number;
  score: number;
  streak: number;
  currentChallenge: Challenge | null;
  isPlaying: boolean;
  status: 'idle' | 'playing' | 'feedback_correct' | 'feedback_wrong';
}
