import { Redirect, Route } from 'react-router-dom';

import {
  IonApp,
  IonRouterOutlet,
  setupIonicReact
} from '@ionic/react';

import { IonReactRouter } from '@ionic/react-router';

import Home from './pages/Home';
import Game from './pages/Game';

/* Core CSS */
import '@ionic/react/css/core.css';

/* Basic CSS */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Dark mode */
import '@ionic/react/css/palettes/dark.system.css';

/* Theme */
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => (

  <IonApp>

    <IonReactRouter>

      <IonRouterOutlet>

        {/* halaman home */}
        <Route exact path="/home">
          <Home />
        </Route>

        {/* halaman game */}
        <Route exact path="/game">
          <Game />
        </Route>

        {/* default */}
        <Route exact path="/">
          <Redirect to="/home" />
        </Route>

      </IonRouterOutlet>

    </IonReactRouter>

  </IonApp>

);

export default App;