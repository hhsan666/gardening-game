// The game as a whole: which screen is showing, the garden's state, input, sound and music.
// Screens ask the app to move on (goNight, goResults, …); the app owns the one state object.
import { startMorning } from './garden/overnight.js';
import { newGame } from './garden/garden-state.js';
import { createTitleScreen } from './screens/title-screen.js';
import { createGardenScreen } from './screens/garden-screen.js';
import { createNightScreen } from './screens/night-screen.js';
import { createResultsScreen } from './screens/results-screen.js';
import { createAlmanacScreen } from './screens/almanac-screen.js';
import { createAudio } from './audio/audio-engine.js';
import { createMusic, tickMusic } from './audio/music.js';

export function createApp(seed) {
  const app = { seed, timeScale: 1, state: newGame(seed), audio: createAudio(), music: createMusic(), screen: null, previous: null, toastOnEnter: null };
  const screens = {
    title: createTitleScreen(app),
    garden: createGardenScreen(app),
    night: createNightScreen(app),
    results: createResultsScreen(app),
    almanac: createAlmanacScreen(app),
  };
  const go = (name, arg) => {
    app.previous = app.screenName;
    app.screenName = name;
    app.screen = screens[name];
    app.screen.enter(arg);
  };
  app.newGarden = () => {
    app.state = newGame(app.seed);
    startMorning(app.state);
    go('garden');
  };
  app.goGarden = (message) => { app.morningMessage = message ?? null; go('garden'); };
  app.goNight = (line) => go('night', line);
  app.goResults = () => go('results');
  app.goAlmanac = () => go('almanac');
  app.back = () => go(app.previous && app.previous !== 'almanac' ? app.previous : 'title');
  app.update = (dt, input, t) => {
    if (input.pressed.size > 0 || input.mouse.clicked) app.audio.start();
    if (input.hit('`')) app.audio.toggleMute();
    // fast-forward: '=' doubles the pace (up to x4), '-' returns to normal
    if (input.hit('=', '+')) app.timeScale = Math.min(4, app.timeScale * 2);
    if (input.hit('-')) app.timeScale = 1;
    app.screen.update(dt, input);
    tickMusic(app.music, app.audio, app.state.season, t);
  };
  app.draw = (ctx, t) => {
    app.screen.draw(ctx, t);
    // the fast-forward badge, on the garden and the night only, clear of the timelapse card
    if (app.timeScale > 1 && (app.screenName === 'garden' || app.screenName === 'night')) {
      ctx.fillStyle = 'rgba(30,20,10,0.6)';
      ctx.fillRect(964, 150, 52, 20);
      ctx.fillStyle = '#fff6e0';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(`▶▶ x${app.timeScale}`, 990, 164);
    }
  };
  app.isBusy = () => app.screenName === 'garden' && screens.garden.isBusy();
  app.panel = () => (app.screenName === 'garden' ? screens.garden.panelOpen() : null);
  app.findButton = (id) => (app.screen.findButton ? app.screen.findButton(id) : null);
  go('title');
  return app;
}
