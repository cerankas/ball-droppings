export class LocalStorage {
  static getScenes() {
    const scenes: {name:string, json:string}[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (!key.startsWith('scene ')) continue;
      const scene = localStorage.getItem(key);
      if (!scene) continue;
      const name = key.substring(6);
      scenes.push({name:name, json:scene});
    }
    scenes.sort((a,b) => a.name < b.name ? -1 : 1);
    return scenes;
  }

  static saveScene(scene: string) {
    const date = new Date().toISOString();
    const timestamp = date.substring(0,10)+' '+ date.substring(11,19);
    localStorage.setItem(`scene ${timestamp}`, scene);
  }
}