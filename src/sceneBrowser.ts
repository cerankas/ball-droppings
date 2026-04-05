import { Scene } from "./scene";
import { LocalStorage } from "./localStorage";
import { Screen } from "./screen";

export class SceneBrowser {
  static scenes: Scene[] = [];
  static activeScene: Scene|null = null;
  static onClick: (scene: string) => void;

  static get opened() { return this.container.open; }

  static get container() { return document.getElementById('sceneBrowser') as HTMLDialogElement; }

  static open(onClick: (scene: string)=>void) {
    this.onClick = onClick;
    this.container.innerHTML = '';
    this.container.showModal();
    const container = this.container.appendChild(document.createElement('div'));
    container.style = 'display: grid; grid-template-columns: repeat(5, 1fr); gap: 1.2vmin;'

    const scenes = LocalStorage.getScenes();

    for (const sceneData of scenes) {
      const div = container.appendChild(document.createElement('div'));
      const width = (document.body.clientWidth / 6) | 0;
      const height = (width / 2) | 0;
      div.style = `width: ${width}px; height: ${height}px; background-color: black;`;
      const name = div.appendChild(document.createElement('div'));
      name.innerHTML = sceneData.name;
      name.style = 'position: absolute; margin: 2px; color: gray; font-family: arial; font-size: 10px;';
      const canvas = div.appendChild(document.createElement('canvas'));
      const screen = new Screen(canvas);
      const scene = new Scene(screen);
      scene.setFromString(sceneData.json);
      const box = scene.getBoundingBox();
      screen.resizeToBox(...box);
      scene.draw();
      canvas.onclick = () => { onClick(sceneData.json); this.container.close(); };
      canvas.onmouseover = () => { this.activeScene = scene; };
      canvas.onmouseout = () => { this.activeScene = null; };
    }
  }
}