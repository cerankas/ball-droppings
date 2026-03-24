import { Game } from "./game";
import { LocalStorage } from "./localStorage";
import { Screen } from "./screen";

export class SceneBrowser {
  static scenes = [];
  static activeScene = null;

  static get opened() { return this.container.open; }

  static get container() { return document.getElementById('sceneBrowser'); }

  static open(onClick) {
    this.onClick = onClick;
    this.active = null;
    this.container.innerHTML = '';
    this.container.showModal();
    const container = this.container.appendChild(document.createElement('div'));
    container.style = 'display: grid; grid-template-columns: repeat(5, 1fr); gap: 1.2vmin;'

    const scenes = LocalStorage.getScenes();

    for (const scene of scenes) {
      const div = container.appendChild(document.createElement('div'));
      const width = (document.body.clientWidth / 6) | 0;
      const height = (width / 2) | 0;
      div.style = `width: ${width}px; height: ${height}px; background-color: black;`;
      const name = div.appendChild(document.createElement('div'));
      name.innerHTML = scene.name;
      name.style = 'position: absolute; margin: 2px; color: gray; font-family: arial; font-size: 10px;';
      const canvas = div.appendChild(document.createElement('canvas'));
      const screen = new Screen(canvas);
      const game = new Game(screen);
      game.setFromJSON(scene.json);
      const box = game.getBoundingBox();
      screen.resizeToBox(...box);
      game.draw(screen.ctx);
      canvas.onclick = () => { onClick(scene.json); this.container.close(); };
      canvas.onmouseover = () => { this.activeScene = game; };
      canvas.onmouseout = () => { this.activeScene = null; };
    }
  }

  static animate(dt) {
    if (!this.activeScene) return;
    this.activeScene.animate(dt);
  }
}