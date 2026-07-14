import {
  IonContent,
  IonPage
} from '@ionic/react';
import './Game.css';
import { useEffect, useState, useCallback, useRef } from 'react';

const Game: React.FC = () => {

  const CELL_SIZE = 10;
  
  const [boardW, setBoardW] = useState(0); 
  const [boardH, setBoardH] = useState(0); 
  const boardRef = useRef<HTMLDivElement>(null);

  const [snake, setSnake] = useState<{x: number, y: number}[]>([]);
  const [direction, setDirection] = useState('RIGHT');
  const [food, setFood] = useState({ x: -1, y: -1 });
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isReady, setIsReady] = useState(false); 
  const [isPaused, setIsPaused] = useState(false);
  
  const [difficulty, setDifficulty] = useState<string>('NORMAL');
  const [obstacles, setObstacles] = useState<{x: number, y: number}[]>([]);

  // Ref untuk pengontrol musik game berjalan (Game Loop Beat BGM)
  const gameAudioCtxRef = useRef<AudioContext | null>(null);
  const gameBgmIntervalRef = useRef<any>(null);

  const getSpeed = (): number => {
    if (difficulty === 'EASY') return 240;
    if (difficulty === 'HARD') return 100;
    return 160; 
  };

  // 1. Fungsi Mengatur Putaran Musik Saat Gameplay Berjalan
  const startGameplayMusic = () => {
    try {
      if (gameBgmIntervalRef.current) clearInterval(gameBgmIntervalRef.current);
      if (!gameAudioCtxRef.current) {
        gameAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = gameAudioCtxRef.current;
      
      // Ritme Beat Drum Retro Konstan (Khas Permainan Arkade)
      const rhythmNotes = [110, 130, 110, 150]; 
      let rhythmIndex = 0;

      gameBgmIntervalRef.current = setInterval(() => {
        if (ctx.state === 'suspended') return;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(rhythmNotes[rhythmIndex], ctx.currentTime);
        
        gain.gain.setValueAtTime(0.05, ctx.currentTime); 
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.12);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
        
        rhythmIndex = (rhythmIndex + 1) % rhythmNotes.length;
      }, getSpeed() * 2); // Tempo musik otomatis sinkron dengan kecepatan ular kamu!

    } catch(e) {
      console.log("Audio Gameplay tertahan browser");
    }
  };

  const stopGameplayMusic = () => {
    if (gameBgmIntervalRef.current) {
      clearInterval(gameBgmIntervalRef.current);
      gameBgmIntervalRef.current = null;
    }
  };

  const generateObstaclesLayout = (cols: number, rows: number): {x: number, y: number}[] => {
    const midY = Math.floor(rows / 2) - 4; 
    const midX = Math.floor(cols / 2) - 2;
    return [
      { x: midX, y: midY },
      { x: midX + 1, y: midY },
      { x: midX + 2, y: midY },
      { x: midX + 3, y: midY },
      { x: midX + 4, y: midY },
    ];
  };

  const setupNewGame = (cols: number, rows: number) => {
    const centerX = Math.floor(cols / 2);
    const centerY = Math.floor(rows / 2) + 2; 
    const initialSnake = [
      { x: centerX, y: centerY },
      { x: centerX - 1, y: centerY },
      { x: centerX - 2, y: centerY }
    ];
    setSnake(initialSnake);
    setDirection('RIGHT');
    setScore(0);
    setIsPaused(false);
    setObstacles([]);
    
    const initialFood = generateFood(initialSnake, [], cols, rows);
    setFood(initialFood);
    
    // Mulai musik game baru
    startGameplayMusic();
  };

  const generateFood = useCallback((currentSnake: {x: number, y: number}[], currentObstacles: {x: number, y: number}[], currentW: number, currentH: number) => {
    if (currentW <= 0 || currentH <= 0) return { x: 0, y: 0 };
    
    let newFood = { x: 0, y: 0 };
    let isSafe = false;
    let attempts = 0;
    
    while (!isSafe && attempts < 150) {
      newFood = {
        x: Math.floor(Math.random() * currentW),
        y: Math.floor(Math.random() * currentH)
      };
      
      const onSnake = currentSnake.some(part => part.x === newFood.x && part.y === newFood.y);
      const onObstacle = currentObstacles.some(obs => obs.x === newFood.x && obs.y === newFood.y);
      
      if (!onSnake && !onObstacle) isSafe = true;
      attempts++;
    }
    return newFood;
  }, []);

  // Efek Inisialisasi Layar & Baca Save
  useEffect(() => {
    const currentBoard = boardRef.current;
    if (!currentBoard) return;

    const savedDiff = sessionStorage.getItem('snake_difficulty') || 'NORMAL';
    setDifficulty(savedDiff);

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const width = entry.contentRect.width;
        const height = entry.contentRect.height;
        
        const cols = Math.floor(width / CELL_SIZE);
        const rows = Math.floor(height / CELL_SIZE);
        
        if (cols > 0 && rows > 0) {
          setBoardW(cols);
          setBoardH(rows);

          const savedSession = localStorage.getItem('snake_save_session');
          
          if (savedSession) {
            try {
              const parsed = JSON.parse(savedSession);
              setSnake(parsed.snake);
              setDirection(parsed.direction);
              setFood(parsed.food);
              setScore(parsed.score); 
              setObstacles(parsed.obstacles || []);
              setIsPaused(true); // Sesi lama masuk ke kondisi pause
              stopGameplayMusic();
            } catch (e) {
              setupNewGame(cols, rows);
            }
          } else {
            setupNewGame(cols, rows);
          }

          setIsReady(true);
        }
      }
    });

    resizeObserver.observe(currentBoard);
    return () => {
      resizeObserver.disconnect();
      stopGameplayMusic();
    };
  }, []);

  useEffect(() => {
    const savedBest = localStorage.getItem('snakeBestScore');
    if (savedBest) {
      setBestScore(parseInt(savedBest, 10));
    }
    return () => stopGameplayMusic();
  }, []);

  // Efek Kontrol On/Off BGM sesuai Status Pause Game
  useEffect(() => {
    if (isPaused || gameOver || !isReady) {
      stopGameplayMusic();
    } else {
      startGameplayMusic();
    }
  }, [isPaused, gameOver, isReady]);

  // Loop Gerak Ular
  useEffect(() => {
    if (!isReady || gameOver || isPaused || snake.length === 0 || boardW === 0 || boardH === 0) return;

    const interval = setInterval(() => {
      moveSnake();
    }, getSpeed());

    return () => clearInterval(interval);
  }, [snake, direction, gameOver, isReady, isPaused, boardW, boardH, difficulty]);

  const moveSnake = () => {
    if (snake.length === 0) return;

    const head = snake[0];
    let newHead = { ...head };

    if (direction === 'RIGHT') newHead.x += 1;
    if (direction === 'LEFT') newHead.x -= 1;
    if (direction === 'UP') newHead.y -= 1;
    if (direction === 'DOWN') newHead.y += 1;

    // Tabrak Dinding
    if (newHead.x >= boardW || newHead.x < 0 || newHead.y >= boardH || newHead.y < 0) {
      triggerGameOver();
      return;
    }

    // Tabrak Badan
    if (snake.some(part => part.x === newHead.x && part.y === newHead.y)) {
      triggerGameOver();
      return;
    }

    // Tabrak Rintangan Balok
    if (obstacles.some(obs => obs.x === newHead.x && obs.y === newHead.y)) {
      triggerGameOver();
      return;
    }

    const newSnake = [newHead, ...snake];
    let nextFood = { ...food };
    let nextScore = score;
    let currentObs = [...obstacles];

    // Aktifkan Balok Rintangan pas Skor naik ke 15
    if (score + 1 === 15 && newHead.x === food.x && newHead.y === food.y && obstacles.length === 0) {
      currentObs = generateObstaclesLayout(boardW, boardH);
      setObstacles(currentObs);
    }

    if (newHead.x === food.x && newHead.y === food.y) {
      playSound('eat');
      nextScore = score + 1;
      setScore(nextScore);
      
      if (nextScore > bestScore) {
        setBestScore(nextScore);
        localStorage.setItem('snakeBestScore', nextScore.toString());
      }
      
      nextFood = generateFood(newSnake, currentObs, boardW, boardH);
      setFood(nextFood);
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);

    localStorage.setItem('snake_save_session', JSON.stringify({
      snake: newSnake,
      direction: direction,
      food: nextFood,
      score: nextScore,
      obstacles: currentObs
    }));
  };

  const playSound = (type: 'eat' | 'crash') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'eat') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.08);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.08);
      } else if (type === 'crash') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(40, audioCtx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.35);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      }
    } catch (e) {
      console.log("Audio diblokir");
    }
  };

  // 2. Trigger Game Over Lengkap dengan Efek Geter HP (Vibration API)
  const triggerGameOver = () => {
    playSound('crash');
    
    // HP Bergetar kencang selama 300 milidetik saat nabrak crash!
    if (navigator.vibrate) {
      navigator.vibrate(300); 
    }

    stopGameplayMusic();
    setGameOver(true);
    localStorage.removeItem('snake_save_session');
  };

  const restartGame = () => {
    setGameOver(false);
    setupNewGame(boardW, boardH);
  };

  const togglePause = () => {
    // Aktifkan kembali audio context jika diblokir sistem
    if (gameAudioCtxRef.current && gameAudioCtxRef.current.state === 'suspended') {
      gameAudioCtxRef.current.resume();
    }
    setIsPaused(!isPaused);
  };

  const handleDirection = (newDir: string) => {
    if (isPaused) return; 
    if (newDir === 'UP' && direction === 'DOWN') return;
    if (newDir === 'DOWN' && direction === 'UP') return;
    if (newDir === 'LEFT' && direction === 'RIGHT') return;
    if (newDir === 'RIGHT' && direction === 'LEFT') return;
    setDirection(newDir);
  };

  return (
    <IonPage>
      <IonContent fullscreen scrollY={false}>
        <div className="container" onClick={() => {
          if (gameAudioCtxRef.current && gameAudioCtxRef.current.state === 'suspended') {
            gameAudioCtxRef.current.resume();
          }
        }}>
          <div className="phone">

            {/* Scoreboard */}
            <div className="score-box">
              <div>
                <p className="score-label">SCORE ({difficulty})</p>
                <h1 className="score">{score.toString().padStart(3, '0')}</h1>
              </div>
              <div>
                <p className="score-label">BEST</p>
                <h1 className="best">{bestScore.toString().padStart(3, '0')}</h1>
              </div>
            </div>

            {/* Papan Game */}
            <div className="board" ref={boardRef}>
              
              {/* Ular */}
              {isReady && snake.map((part, index) => (
                <div
                  key={index}
                  className={`snake ${index === 0 ? 'head' : ''}`}
                  style={{
                    left: `${part.x * CELL_SIZE}px`,
                    top: `${part.y * CELL_SIZE}px`
                  }}
                ></div>
              ))}

              {/* Rintangan Balok */}
              {isReady && obstacles.map((obs, index) => (
                <div 
                  key={`obs-${index}`}
                  className="obstacle"
                  style={{
                    left: `${obs.x * CELL_SIZE}px`,
                    top: `${obs.y * CELL_SIZE}px`
                  }}
                ></div>
              ))}

              {/* Makanan */}
              {isReady && food.x !== -1 && (
                <div
                  className="food"
                  style={{
                    left: `${food.x * CELL_SIZE}px`,
                    top: `${food.y * CELL_SIZE}px`
                  }}
                ></div>
              )}

              {/* Overlay Pause */}
              {isReady && isPaused && !gameOver && (
                <div className="pause-screen">
                  <h2 className="pause-text">GAME PAUSED</h2>
                  <button className="resume-btn" onClick={togglePause}>CONTINUE</button>
                </div>
              )}

              {/* Pop-up Game Over */}
              {gameOver && (
                <div className="game-over-screen">
                  <h2 className="glitch-text">GAME OVER</h2>
                  <div className="game-over-actions">
                    <button className="restart-btn" onClick={restartGame}>RETRY</button>
                    <a href="/home" className="home-btn" onClick={stopGameplayMusic}>HOME</a>
                  </div>
                </div>
              )}
            </div>

            {/* Controller D-Pad */}
            <div className="controller">
              <button className="control-btn" onClick={() => handleDirection('UP')}>▲</button>
              <div className="middle-control">
                <button className="control-btn" onClick={() => handleDirection('LEFT')}>◀</button>
                <button className={`pause-btn-control ${isPaused ? 'active-pause' : ''}`} onClick={togglePause}>
                  {isPaused ? '▶' : '║'}
                </button>
                <button className="control-btn" onClick={() => handleDirection('RIGHT')}>▶</button>
              </div>
              <button className="control-btn" onClick={() => handleDirection('DOWN')}>▼</button>
            </div>

          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Game;