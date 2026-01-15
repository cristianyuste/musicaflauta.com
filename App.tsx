
import React, { useState, useCallback, useEffect } from 'react';
import { 
  Play, 
  ChevronUp, 
  ChevronDown, 
  Equal, 
  Star, 
  RotateCcw, 
  Bird, 
  Ghost,
  Trophy,
  Mail,
  PartyPopper
} from 'lucide-react';
import { Relation, GameState, Challenge } from './types';
import { audioService } from './services/AudioService';

/**
 * Difficulty Ratios based on musical intervals:
 * 1.5    -> Quinta Justa (Clear difference)
 * 1.33   -> Cuarta Justa
 * 1.26   -> Tercera Mayor
 * 1.19   -> Tercera Menor
 * 1.122  -> Segunda Mayor
 * 1.059  -> Segunda Menor / Semitono (Very hard)
 */
const DIFFICULTY_RATIOS = [1.5, 1.33, 1.26, 1.19, 1.122, 1.059];
const WINNING_SCORE = 25;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState & { won: boolean }>({
    level: 0,
    score: 0,
    streak: 0, // Using this as the "Copas" counter
    currentChallenge: null,
    isPlaying: false,
    status: 'idle',
    won: false
  });

  const [gameStarted, setGameStarted] = useState(false);

  const generateChallenge = useCallback((level: number): Challenge => {
    const freqA = 220 + Math.random() * 440; 
    const relations = [Relation.HIGHER, Relation.LOWER, Relation.EQUAL];
    const relation = relations[Math.floor(Math.random() * relations.length)];
    
    const ratio = DIFFICULTY_RATIOS[Math.min(level, DIFFICULTY_RATIOS.length - 1)];
    
    let freqB = freqA;
    if (relation === Relation.HIGHER) freqB = freqA * ratio;
    if (relation === Relation.LOWER) freqB = freqA / ratio;

    return { freqA, freqB, correctRelation: relation };
  }, []);

  const startNewChallenge = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      currentChallenge: generateChallenge(prev.level),
      status: 'idle',
      isPlaying: false
    }));
  }, [generateChallenge]);

  const handleListen = async () => {
    if (!gameState.currentChallenge || gameState.isPlaying || gameState.won) return;

    setGameState(prev => ({ ...prev, isPlaying: true }));
    await audioService.playChallenge(gameState.currentChallenge.freqA, gameState.currentChallenge.freqB);
    setGameState(prev => ({ ...prev, isPlaying: false, status: 'playing' }));
  };

  const handleAnswer = (userRelation: Relation) => {
    if (!gameState.currentChallenge || gameState.status !== 'playing' || gameState.won) return;

    const isCorrect = userRelation === gameState.currentChallenge.correctRelation;

    if (isCorrect) {
      audioService.playSuccess();
      setGameState(prev => {
        const newStreak = prev.streak + 1;
        const hasWon = newStreak >= WINNING_SCORE;
        const shouldLevelUp = newStreak > 0 && newStreak % 4 === 0;
        
        return {
          ...prev,
          status: hasWon ? 'idle' : 'feedback_correct',
          won: hasWon,
          score: prev.score + 10,
          streak: newStreak,
          level: shouldLevelUp ? prev.level + 1 : prev.level
        };
      });

      if (gameState.streak + 1 < WINNING_SCORE) {
        setTimeout(() => {
          startNewChallenge();
        }, 2000);
      }
    } else {
      audioService.playError();
      setGameState(prev => ({
        ...prev,
        status: 'feedback_wrong',
        streak: Math.max(0, prev.streak - 2) // Subtract 2 trophies, don't reset to 0
      }));
    }
  };

  const startGame = () => {
    audioService.init();
    setGameStarted(true);
    setGameState(prev => ({
      ...prev,
      streak: 0,
      score: 0,
      level: 0,
      won: false,
      currentChallenge: generateChallenge(0)
    }));
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-blue-100 to-pink-100 relative overflow-hidden">
        <div className="text-center bg-white p-12 rounded-[3rem] shadow-2xl border-8 border-yellow-300 max-w-lg w-full z-10">
          <h1 className="text-5xl font-kids text-blue-600 mb-6 drop-shadow-md">Sonidos Mágicos</h1>
          <div className="flex justify-center mb-8 float-animation">
            <Bird size={100} className="text-pink-400 mx-2" />
            <Ghost size={100} className="text-blue-400 mx-2" />
          </div>
          <p className="text-xl text-gray-600 mb-10 font-bold">Consigue {WINNING_SCORE} copas para ganar.</p>
          
          <button 
            onClick={startGame}
            className="group relative inline-flex items-center justify-center p-8 px-16 font-kids text-3xl text-white transition-all duration-200 bg-yellow-400 rounded-full hover:bg-yellow-500 active:scale-95 shadow-[0_10px_0_0_#d1a300] mb-8"
          >
            <Play className="mr-3 fill-current" /> ¡JUGAR!
          </button>

          <div className="pt-6 border-t-2 border-dashed border-gray-100 mt-4">
            <p className="text-gray-400 text-sm font-bold flex items-center justify-center">
              <Mail size={14} className="mr-2" />
              Creador: <span className="ml-1 text-blue-400">c.yustevalero@edu.gva.es</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (gameState.won) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-yellow-100 to-blue-100">
        <div className="text-center bg-white p-12 rounded-[3rem] shadow-2xl border-8 border-yellow-400 max-w-lg w-full animate-bounce-slow">
          <PartyPopper size={100} className="text-yellow-500 mx-auto mb-6" />
          <h1 className="text-5xl font-kids text-blue-600 mb-6">¡VICTORIA!</h1>
          <div className="flex justify-center mb-8">
            <Trophy size={120} className="text-yellow-400 drop-shadow-lg" />
          </div>
          <p className="text-2xl font-kids text-gray-700 mb-10">Has conseguido las {WINNING_SCORE} copas.</p>
          <button 
            onClick={startGame}
            className="p-6 px-12 font-kids text-2xl text-white bg-blue-500 rounded-full hover:bg-blue-600 active:scale-95 shadow-lg"
          >
            VOLVER A JUGAR
          </button>
          <div className="mt-8 text-gray-400 text-sm">
            Creador: c.yustevalero@edu.gva.es
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-blue-50 to-white overflow-hidden p-4">
      {/* Header Info */}
      <div className="flex justify-between items-center w-full max-w-2xl mx-auto mt-4 mb-8">
        <div className="flex items-center bg-white rounded-full px-6 py-2 shadow-md border-4 border-yellow-200">
          <Star className="text-yellow-400 mr-2 fill-current" />
          <span className="text-2xl font-kids text-yellow-600">{gameState.score}</span>
        </div>
        
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Dificultad</span>
          <div className="flex space-x-1 mt-1">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div 
                key={i} 
                className={`h-3 w-6 rounded-full border-2 border-blue-100 transition-colors ${i <= gameState.level ? 'bg-blue-400' : 'bg-white'}`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center bg-white rounded-full px-6 py-2 shadow-md border-4 border-pink-200">
          <Trophy className="text-pink-400 mr-2" />
          <span className="text-2xl font-kids text-pink-600">{gameState.streak} / {WINNING_SCORE}</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
        {/* Main Challenge Area */}
        <div className="relative w-full aspect-square max-w-[360px] mb-12">
          {gameState.status === 'feedback_correct' ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center animate-bounce">
              <Star size={180} className="text-green-400 fill-current mb-4 shadow-green-200 drop-shadow-xl" />
              <p className="font-kids text-4xl text-green-500">¡MUY BIEN!</p>
            </div>
          ) : gameState.status === 'feedback_wrong' ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
               <RotateCcw size={140} className="text-red-400 mb-4 animate-spin-slow cursor-pointer" onClick={handleListen} />
               <p className="font-kids text-3xl text-red-500">¡CASI! (-2 🏆)</p>
               <div className="flex space-x-4 mt-6">
                 <button 
                   onClick={handleListen}
                   className="bg-blue-400 text-white font-kids px-6 py-3 rounded-full hover:bg-blue-500 shadow-lg active:scale-95"
                 >
                   REINTENTAR
                 </button>
                 <button 
                   onClick={startNewChallenge}
                   className="bg-gray-400 text-white font-kids px-6 py-3 rounded-full hover:bg-gray-500 shadow-lg active:scale-95"
                 >
                   SALTAR
                 </button>
               </div>
            </div>
          ) : (
            <button
              onClick={handleListen}
              disabled={gameState.isPlaying}
              className={`w-full h-full rounded-full border-[12px] flex flex-col items-center justify-center transition-all duration-300 shadow-2xl relative
                ${gameState.isPlaying ? 'border-blue-400 bg-blue-100 animate-pulse' : 'border-blue-200 bg-white hover:scale-105 active:scale-95'}
              `}
            >
              {gameState.isPlaying ? (
                <div className="flex space-x-2">
                  <div className="w-8 h-8 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-8 h-8 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-8 h-8 bg-blue-400 rounded-full animate-bounce"></div>
                </div>
              ) : (
                <>
                  <div className="bg-blue-500 p-6 rounded-full shadow-lg mb-4">
                    <Play size={60} className="text-white fill-current translate-x-1" />
                  </div>
                  <span className="font-kids text-2xl text-blue-600">ESCUCHAR</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Buttons Section */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
          <button
            onClick={() => handleAnswer(Relation.LOWER)}
            disabled={gameState.status !== 'playing' || gameState.isPlaying}
            className={`flex flex-col items-center justify-center p-8 rounded-[2.5rem] transition-all duration-200 shadow-lg border-b-8
              ${gameState.status === 'playing' ? 'bg-orange-100 border-orange-300 hover:scale-105 active:scale-95 cursor-pointer' : 'bg-gray-100 border-gray-200 opacity-50 cursor-not-allowed'}
            `}
          >
            <div className="w-20 h-20 mb-2 flex items-center justify-center relative">
               <ChevronDown size={64} className="text-orange-500" strokeWidth={3} />
               <span className="absolute -bottom-2 -right-2 text-4xl">🐻</span>
            </div>
            <span className="font-kids text-xl text-orange-600 uppercase">Grave</span>
          </button>

          <button
            onClick={() => handleAnswer(Relation.EQUAL)}
            disabled={gameState.status !== 'playing' || gameState.isPlaying}
            className={`flex flex-col items-center justify-center p-8 rounded-[2.5rem] transition-all duration-200 shadow-lg border-b-8
              ${gameState.status === 'playing' ? 'bg-green-100 border-green-300 hover:scale-105 active:scale-95 cursor-pointer' : 'bg-gray-100 border-gray-200 opacity-50 cursor-not-allowed'}
            `}
          >
            <div className="w-20 h-20 mb-2 flex items-center justify-center">
              <Equal size={64} className="text-green-500" strokeWidth={4} />
            </div>
            <span className="font-kids text-xl text-green-600 uppercase">Igual</span>
          </button>

          <button
            onClick={() => handleAnswer(Relation.HIGHER)}
            disabled={gameState.status !== 'playing' || gameState.isPlaying}
            className={`flex flex-col items-center justify-center p-8 rounded-[2.5rem] transition-all duration-200 shadow-lg border-b-8
              ${gameState.status === 'playing' ? 'bg-sky-100 border-sky-300 hover:scale-105 active:scale-95 cursor-pointer' : 'bg-gray-100 border-gray-200 opacity-50 cursor-not-allowed'}
            `}
          >
            <div className="w-20 h-20 mb-2 flex items-center justify-center relative">
               <ChevronUp size={64} className="text-sky-500" strokeWidth={3} />
               <span className="absolute -top-2 -right-2 text-4xl">🐦</span>
            </div>
            <span className="font-kids text-xl text-sky-600 uppercase">Agudo</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
