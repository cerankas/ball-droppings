import { Screen } from "./screen";
import { Game } from "./game";
import { Control } from "./control";
import { Audio } from "./audio";


const screen = new Screen();

const game = new Game();

const control = new Control(game, screen);

control.loadFromLocalStorage();

let lastTime = 0;

function animate(currentTime) {
  const dt = Math.min((currentTime - lastTime) / 1000, .1);
  lastTime = currentTime;

  if (!control.paused) {
    if (!control.sourcesPaused) game.updateSources(dt);
    game.updateBalls(dt);
    game.removeOffscreenBalls(...screen.getBoundingBox());
  }

  screen.clear();
  control.draw(screen.ctx);
  game.drawTraces(screen.ctx);
  game.draw(screen.ctx);


  Audio.terminateUnusedVoices();
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);