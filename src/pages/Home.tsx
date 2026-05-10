import { IonContent, IonPage } from '@ionic/react';
import './Home.css';

const Home: React.FC = () => {
  return (
    <IonPage>
      <IonContent fullscreen>

        <div className="container">

          <div className="game-card">

            {/* glow pink */}
            <div className="pink-glow"></div>

            {/* title */}
            <h1 className="title">SNAKE</h1>
            <p className="subtitle">NEON EDITION</p>

            {/* high score */}
            <p className="score">HIGH SCORE 128</p>

            {/* snake */}
            <div className="snake-container">

              <div className="snake-part"></div>
              <div className="snake-part"></div>
              <div className="snake-part"></div>
              <div className="snake-part"></div>
              <div className="snake-part"></div>

              {/* apple */}
              <div className="apple"></div>

            </div>

            {/* tap */}
            <p className="tap-text">TAP TO START</p>

            {/* button */}
            <button className="play-btn">
              ▶ PLAY
            </button>

            {/* best */}
            <p className="best-score">
              🏆 BEST 128
            </p>

            {/* particles */}
            <span className="particle p1"></span>
            <span className="particle p2"></span>
            <span className="particle p3"></span>
            <span className="particle p4"></span>

          </div>

        </div>

      </IonContent>
    </IonPage>
  );
};

export default Home;