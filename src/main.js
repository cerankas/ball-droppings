import { Screen } from "./screen";
import { Game } from "./game";
import { Control } from "./control";
import { SceneBrowser } from "./sceneBrowser";
import { Audio } from "./audio";


const screen = new Screen();

const game = new Game(screen);

const control = new Control(game, screen);

control.loadFromLocalStorage();

let lastTime = 0;

function animate(currentTime) {
  const dt = Math.min((currentTime - lastTime) / 1000, .1);
  lastTime = currentTime;
  
  if (SceneBrowser.opened) {
    SceneBrowser.activeScene?.simulate(dt);
    SceneBrowser.activeScene?.draw(dt);
  }
  else {
    if (!control.paused)
      game.simulate(dt);
    game.draw();
    control.draw(screen.ctx);
  }

  Audio.terminateUnusedVoices();
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);