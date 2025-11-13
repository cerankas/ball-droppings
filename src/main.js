import { Screen } from "./screen";
import { Game } from "./game";
import { Control } from "./control";


const screen = new Screen();

const game = new Game();

const control = new Control(game, screen);

let lastTime = 0;

function animate(currentTime) {
  const dt = Math.min((currentTime - lastTime) / 1000, .1);
  lastTime = currentTime;

  if (!control.paused) {
    if (!control.sourcesPaused) game.updateSources(dt);
    game.updateBalls(dt);
    game.removeOffscreenBalls(screen.width, screen.height);
  }

  screen.clear();
  control.draw(screen.ctx);
  game.draw(screen.ctx);

  game.drawbg(screen.bgctx);

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);