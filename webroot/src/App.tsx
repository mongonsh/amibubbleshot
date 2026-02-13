import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Target, Trophy, XCircle, Play, RefreshCw } from 'lucide-react';
import './App.css';

// Game Constants
const BUBBLE_RADIUS = 20;
const BULLET_SPEED = 8;
const BUBBLE_DROP_SPEED = 0.5; // slow drop
const GAME_DURATION = 30; // 30 seconds

type GameState = 'start' | 'playing' | 'won' | 'lost';

interface Bubble {
  id: number;
  x: number;
  y: number;
  color: string;
  isSquishy: boolean;
}

interface Bullet {
  id: number;
  x: number;
  y: number;
}

const COLORS = [
  'radial-gradient(circle at 30% 30%, #ff0 0%, #ff00cc 100%)',
  'radial-gradient(circle at 30% 30%, #0ff 0%, #3333ff 100%)',
  'radial-gradient(circle at 30% 30%, #0f0 0%, #00cc00 100%)',
  'radial-gradient(circle at 30% 30%, #fff 0%, #ffdd00 100%)',
];

function App() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);

  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize Game





  // Ref-based Game Engine Implementation
  // This is much more reliable for high-frequency updates

  const gameRef = useRef({
    bubbles: [] as Bubble[],
    bullets: [] as Bullet[],
    playerX: window.innerWidth / 2,
    lastTime: 0
  });

  // Force render
  const [, setTick] = useState(0);

  const spawnBullet = () => {
    gameRef.current.bullets.push({
      id: Date.now(),
      x: gameRef.current.playerX,
      y: window.innerHeight - 80
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (gameState === 'playing') {
      gameRef.current.playerX = e.clientX;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (gameState === 'playing') {
      gameRef.current.playerX = e.touches[0].clientX;
    }
  };

  const handleClick = () => {
    if (gameState === 'playing') spawnBullet();
  };

  useEffect(() => {
    if (gameState !== 'playing') return;

    let animationFrameId: number;

    const loop = () => {
      const state = gameRef.current;

      // Update Physics

      // Bubbles
      state.bubbles.forEach(b => b.y += BUBBLE_DROP_SPEED);

      // Bullets
      state.bullets.forEach(b => b.y -= BULLET_SPEED);
      state.bullets = state.bullets.filter(b => b.y > -50);

      // Collision
      const bulletsToRemove = new Set<number>();
      const bubblesToRemove = new Set<number>();

      state.bullets.forEach(bullet => {
        state.bubbles.forEach(bubble => {
          if (bubblesToRemove.has(bubble.id)) return;
          const dx = bullet.x - bubble.x;
          const dy = bullet.y - bubble.y;
          if (Math.sqrt(dx * dx + dy * dy) < BUBBLE_RADIUS + 10) {
            bulletsToRemove.add(bullet.id);
            bubblesToRemove.add(bubble.id);

            // Sparkle effect
            confetti({
              particleCount: 15,
              spread: 40,
              origin: { x: bubble.x / window.innerWidth, y: bubble.y / window.innerHeight },
              colors: ['#FFFFFF', '#FFD700', '#FF00CC'],
              disableForReducedMotion: true,
              scalar: 0.8
            });

            setScore(s => s + 100);
          }
        });
      });

      state.bullets = state.bullets.filter(b => !bulletsToRemove.has(b.id));
      state.bubbles = state.bubbles.filter(b => !bubblesToRemove.has(b.id));

      // Check Win/Loss

      // Need a way to track if we started with bubbles.
      // Simple check: if bubbles are empty now, win (assuming we spawned them).
      // But we spawn them before setting state to playing.

      if (state.bubbles.length === 0) {
        setGameState('won');
        return;
      }

      if (state.bubbles.some(b => b.y > window.innerHeight - 100)) {
        setGameState('lost');
        return;
      }

      setTick(t => t + 1); // Trigger render
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameState]);


  // Timer Effect
  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setGameState('lost'); // Time over = loss based on "before finish time must shot all"
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState]);

  // Devvit Integration: Send score on Game Over
  useEffect(() => {
    if (gameState === 'won' || gameState === 'lost') {
      console.log('Game Over, sending score:', score);
      window.parent.postMessage({ type: 'GAME_OVER', score: score, result: gameState }, '*');
    }
  }, [gameState, score]);

  // Initial Setup Sync
  useEffect(() => {
    if (gameState === 'playing') {
      // Reset Ref State
      const rows = 5;
      const cols = Math.floor(window.innerWidth / (BUBBLE_RADIUS * 2.5)) - 2;
      const newBubbles = [];
      const startX = (window.innerWidth - (cols * BUBBLE_RADIUS * 2.5)) / 2 + BUBBLE_RADIUS;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          newBubbles.push({
            id: r * 100 + c,
            x: startX + c * (BUBBLE_RADIUS * 2.5),
            y: 60 + r * (BUBBLE_RADIUS * 2.5),
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            isSquishy: true
          });
        }
      }
      gameRef.current.bubbles = newBubbles;
      gameRef.current.bullets = [];
      gameRef.current.playerX = window.innerWidth / 2;
      setScore(0);
      setTimeLeft(GAME_DURATION);
    }
  }, [gameState]);


  return (
    <div
      className="game-container"
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      onClick={handleClick}
      ref={containerRef}
    >
      <div className="background-stars"></div>

      {/* HUD */}
      <div className="hud">
        <div className="hud-item"><Target className="icon" /> {score}</div>
        <div className="hud-item"><span className={timeLeft < 10 ? 'urgent' : ''}>{timeLeft}s</span></div>
      </div>

      {/* Game World */}
      <div className="game-world">
        <AnimatePresence>
          {gameState === 'playing' && gameRef.current.bubbles.map(bubble => (
            <motion.div
              key={bubble.id}
              className="bubble squishy sparkling"
              style={{
                left: bubble.x - BUBBLE_RADIUS,
                top: bubble.y - BUBBLE_RADIUS,
                width: BUBBLE_RADIUS * 2,
                height: BUBBLE_RADIUS * 2,
                background: bubble.color,
                boxShadow: '0 0 10px rgba(255,255,255,0.5), inset 0 0 5px rgba(255,255,255,0.5)'
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
            />
          ))}
        </AnimatePresence>

        {/* Bullets */}
        {gameState === 'playing' && gameRef.current.bullets.map(bullet => (
          <div
            key={bullet.id}
            className="bullet"
            style={{
              left: bullet.x - 5,
              top: bullet.y - 10
            }}
          />
        ))}

        {/* Player Shooter */}
        {gameState === 'playing' && (
          <div
            className="player-shooter"
            style={{
              left: gameRef.current.playerX - 25,
              bottom: 20
            }}
          >
            <div className="cannon"></div>
          </div>
        )}
      </div>

      {/* UI Overlays */}
      {gameState === 'start' && (
        <div className="overlay start-screen">
          <h1 className="title">BUBBLE SHOT</h1>
          <p className="subtitle">Dark Galaxy Edition</p>
          <button className="btn-primary" onClick={() => setGameState('playing')}>
            <Play size={24} /> START GAME
          </button>
        </div>
      )}

      {gameState === 'won' && (
        <div className="overlay win-screen">
          <Trophy size={64} color="#FFD700" className="mb-4" />
          <h1>VICTORY!</h1>
          <p>Score: {score}</p>
          <div className="prize-box">
            <p>🏆 STALKER PRIZE UNLOCKED! 🏆</p>
            <div className="sticker-reward">🌟</div>
          </div>
          <button className="btn-primary" onClick={() => window.parent.postMessage({ type: 'SHARE_SCORE', score }, '*')}>
            SHARE SCORE
          </button>
          <button className="btn-secondary" onClick={() => setGameState('start')} style={{ marginTop: '10px', background: 'transparent', border: '1px solid white', color: 'white', padding: '10px 20px', borderRadius: '20px' }}>
            <RefreshCw size={16} /> PLAY AGAIN
          </button>
        </div>
      )}

      {gameState === 'lost' && (
        <div className="overlay loose-screen">
          <XCircle size={64} color="#FF4444" className="mb-4" />
          <h1>GAME OVER</h1>
          <p>Time's up or bubbles reached bottom!</p>
          <button className="btn-primary" onClick={() => setGameState('start')}>
            <RefreshCw size={24} /> RETRY
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
