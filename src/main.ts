import { Screen } from "./screen";
import { Scene } from "./scene";
import { Control } from "./control";
import { SceneBrowser } from "./sceneBrowser";
import { Audio } from "./audio";


const screen = new Screen();

const scene = new Scene(screen);

const control = new Control(scene, screen);

control.loadFromLocalStorage();

let lastTime = 0;

function animate(currentTime: number) {
  const dt = Math.min((currentTime - lastTime) / 1000, .1);
  lastTime = currentTime;
  
  if (SceneBrowser.opened) {
    SceneBrowser.activeScene?.simulate(dt);
    SceneBrowser.activeScene?.draw();
  }
  else {
    if (!control.paused)
      scene.simulate(dt);
    scene.draw();
    control.draw();
  }

  Audio.terminateUnusedVoices();
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);