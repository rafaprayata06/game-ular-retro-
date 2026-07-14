import { IonContent, IonPage, useIonViewWillEnter, useIonViewWillLeave } from '@ionic/react';
import './Home.css';
import { useState, useRef } from 'react';

const Home: React.FC = () => {
  const [highScore, setHighScore] = useState<number>(0);
  const [selectedLevel, setSelectedLevel] = useState<string>('NORMAL'); 
  const [hasActiveSession, setHasActiveSession] = useState<boolean>(false);
  const [showWarning, setShowWarning] = useState<boolean>(false);
  
  // Ref untuk mengontrol Audio Background Musik
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bgmIntervalRef = useRef<any>(null);

  // Fungsi Synthesizer Musik Retro untuk Halaman Utama (Home BGM)
  const startHomeMusic = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      
      // Melodi Retro Sederhana Loop
      const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 349.23, 329.63, 293.66]; // C4 ke G4
      let currentNoteIndex = 0;

      bgmIntervalRef.current = setInterval(() => {
        if (ctx.state === 'suspended') return;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle'; // Suara khas game jadul yang lembut
        osc.frequency.setValueAtTime(notes[currentNoteIndex], ctx.currentTime);
        
        gain.gain.setValueAtTime(0.04, ctx.currentTime); // Volume kecil biar ga mengganggu
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
        
        currentNoteIndex = (currentNoteIndex + 1) % notes.length;
      }, 500); // Ketukan nada setiap 0.5 detik

    } catch (e) {
      console.log("Audio BGM terkunci, menunggu interaksi user.");
    }
  };

  const stopHomeMusic = () => {
    if (bgmIntervalRef.current) clearInterval(bgmIntervalRef.current);
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
  };

  useIonViewWillEnter(() => {
    const savedBest = localStorage.getItem('snakeBestScore');
    if (savedBest) {
      setHighScore(parseInt(savedBest, 10));
    }

    const savedSession = localStorage.getItem('snake_save_session');
    if (savedSession) {
      setHasActiveSession(true);
      const savedDiff = sessionStorage.getItem('snake_difficulty') || 'NORMAL';
      setSelectedLevel(savedDiff);
    } else {
      setHasActiveSession(false);
      const savedDiff = sessionStorage.getItem('snake_difficulty') || 'NORMAL';
      setSelectedLevel(savedDiff);
    }

    // Jalankan musik begitu user membuka atau berinteraksi di Home
    startHomeMusic();
  });

  useIonViewWillLeave(() => {
    stopHomeMusic();
  });

  const formattedScore = highScore.toString().padStart(3, '0');

  const handleLevelClick = (level: string) => {
    // Aktifkan AudioContext jika terblokir browser lewat klik tombol
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    
    if (hasActiveSession) {
      setShowWarning(true);
      return;
    }
    setSelectedLevel(level);
  };

  const handlePlay = () => {
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    sessionStorage.setItem('snake_difficulty', selectedLevel);
    stopHomeMusic();
    window.location.href = '/game';
  };

  const handleResetSession = () => {
    localStorage.removeItem('snake_save_session');
    setHasActiveSession(false);
    setShowWarning(false);
  };

  return (
    <IonPage>
      <IonContent fullscreen scrollY={false} onClick={() => {
        if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume();
        }
      }}>
        <div className="container">
          <div className="phone-home">
            <div className="pink-glow"></div>

            <div className="brand-section">
              <h1 className="title animated-float">SNAKE</h1>
              <p className="subtitle">NEON EDITION</p>
              <p className="score">HIGH SCORE {formattedScore}</p>
            </div>

            {/* Menu Pilihan Difficulty */}
            <div className="difficulty-container">
              <p className="diff-title">SELECT DIFFICULTY</p>
              <div className="diff-options">
                <button 
                  className={`diff-btn easy ${selectedLevel === 'EASY' ? 'active' : ''}`}
                  onClick={() => handleLevelClick('EASY')}
                >
                  EASY
                </button>
                <button 
                  className={`diff-btn normal ${selectedLevel === 'NORMAL' ? 'active' : ''}`}
                  onClick={() => handleLevelClick('NORMAL')}
                >
                  NORMAL
                </button>
                <button 
                  className={`diff-btn hard ${selectedLevel === 'HARD' ? 'active' : ''}`}
                  onClick={() => handleLevelClick('HARD')}
                >
                  HARD
                </button>
              </div>
            </div>

            <div className="action-section">
              <p className="tap-start-text">TAP BUTTON BELOW</p>
              <button onClick={handlePlay} className="play-btn">
                {hasActiveSession ? '▶ CONTINUE GAME' : '▶ PLAY GAME'}
              </button>

              <p className="best-score">
                🏆 BEST {formattedScore}
              </p>
            </div>

            {/* Pop-up Overlay Peringatan Kunci Level */}
            {showWarning && (
              <div className="popup-overlay">
                <div className="popup-box">
                  <h3>GAME IN PROGRESS!</h3>
                  <p>Kamu punya game yang belum selesai di level <strong>{selectedLevel}</strong>. Selesaikan game terlebih dahulu atau reset data game untuk mengganti level.</p>
                  <div className="popup-actions">
                    <button className="popup-btn-close" onClick={() => setShowWarning(false)}>CLOSE</button>
                    <button className="popup-btn-reset" onClick={handleResetSession}>RESET GAME</button>
                  </div>
                </div>
              </div>
            )}

            {/* Partikel Neon Bergerak Berputar Otomatis */}
            <span className="particle p1 animated-particle-1"></span>
            <span className="particle p2 animated-particle-2"></span>
            <span className="particle p3 animated-particle-3"></span>
            <span className="particle p4 animated-particle-4"></span>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;