export class LocalStorage {
  static getScenes() {
    let scenes = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key.startsWith('scene ')) continue;
      const scene = localStorage.getItem(key);
      const name = key.substring(6);
      scenes.push({name:name, json:scene});
    }
    scenes.sort((a,b) => a.name < b.name ? -1 : 1);
    return scenes;
  }

  static saveScene(scene) {
    const date = new Date().toISOString();
    const timestamp = date.substring(0,10)+' '+ date.substring(11,19);
    localStorage.setItem(`scene ${timestamp}`, scene);
  }
}