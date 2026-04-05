import { Line } from "./line";
import { distance, nextInSeries, snapToGrid } from "./math";
import { filterArray } from "./util";
import { Vec2 } from "./vec2";
import { Source } from "./source";
import { Magnet } from "./magnet";
import { Audio } from "./audio";
import { SceneBrowser } from "./sceneBrowser";
import { LocalStorage } from "./localStorage";
import { Scene } from "./scene";
import { Screen } from "./screen";
import { Point } from "./point";
import { Icon, Icons } from "./icons";
import { History } from "./history";

export class Control {
  scene: Scene;
  screen: Screen;
  paused: boolean;
  soundEnabled: boolean;
  gridEnabled: boolean;
  gridSize: number;
  moving: Point|null;
  hovered: Point|null;
  mouse: Vec2;
  movedSinceMouseDown = false;
  modes: {[id:string]:Icon} = {
    manipulate: Icons.manipulate,
    move: Icons.move,
    line: Icons.line,
    source: Icons.source,
    magnetPlus: Icons.magnetPlus,
    magnetMinus: Icons.magnetMinus,
    delete: Icons.delete,
  }
  mode = this.modes.manipulate;
  history = new History((data: ReturnType<Scene['objectsToString']>) => this.scene.setObjectsFromString(data));

  constructor(scene: Scene, screen: Screen) {
    this.scene = scene;
    this.screen = screen;

    this.paused = true;

    this.soundEnabled = (localStorage.getItem('soundEnabled') ?? 'true') == 'true';
    this.updateAudioState();

    this.gridEnabled = (localStorage.getItem('gridEnabled') ?? 'false') == 'true';
    this.gridSize = parseFloat(localStorage.getItem('gridSize') ?? '50');

    this.moving = null;
    this.hovered = null;
    this.mouse = new Vec2(0,0);

    this.setupToolbar();
    this.setupEvents();

    this.setSceneFromString(localStorage.getItem('state') || '');
  }

  setupToolbar() {
    Icons.play.icon.addEventListener('click', () => this.setPaused(false));
    Icons.pause.icon.addEventListener('click', () => this.setPaused(true));
    this.setPaused(this.paused);

    Icons.speed.icon.addEventListener('wheel', (e:WheelEvent) => this.setSpeed(nextInSeries(this.scene.speed, -e.deltaY, e.shiftKey)));
    Icons.speed.icon.addEventListener('mousedown', (e:MouseEvent) => { if (e.button == 2) this.setSpeed(1); });
    
    Icons.gravity.icon.addEventListener('wheel', (e:WheelEvent) => this.setGravity(nextInSeries(this.scene.gravity, -e.deltaY, e.shiftKey)));
    Icons.gravity.icon.addEventListener('mousedown', (e:MouseEvent) => { if (e.button == 2) { this.scene.gravity = 1; this.setGravity(1); } });

    Icons.open.icon.addEventListener('click', () => this.openSceneBrowser());
    Icons.save.icon.addEventListener('click', () => this.saveScene());

    Icons.sound.icon.addEventListener('click', () => this.setSoundEnabled(!this.soundEnabled));
    Icons.sound.enabled = this.soundEnabled;

    Icons.grid.icon.addEventListener('click', () => this.setGridEnabled(!this.gridEnabled));
    Icons.grid.icon.addEventListener('wheel', (e:WheelEvent) => this.setGridSize(this.gridSize * (e.deltaY > 0 ? .5 : 2)));
    Icons.grid.icon.addEventListener('mousedown', (e:MouseEvent) => { if (e.button == 2) this.setGridSize(40); });
    Icons.grid.enabled = this.gridEnabled;

    Icons.undo.icon.addEventListener('click', () => this.history.back());
    Icons.redo.icon.addEventListener('click', () => this.history.forward());

    Icons.manipulate.icon.addEventListener('click', () => this.setMode(this.modes.manipulate));
    Icons.move.icon.addEventListener('click', () => this.setMode(this.modes.move));
    Icons.source.icon.addEventListener('click', () => this.setMode(this.modes.source));
    Icons.line.icon.addEventListener('click', () => this.setMode(this.modes.line));
    Icons.magnetPlus.icon.addEventListener('click', () => this.setMode(this.modes.magnetPlus));
    Icons.magnetMinus.icon.addEventListener('click', () => this.setMode(this.modes.magnetMinus));
    Icons.delete.icon.addEventListener('click', () => this.setMode(this.modes.delete));
    Icons.manipulate.icon.click();
  }

  setupEvents() {
    window.addEventListener('resize', () => this.screen.handleWindowResize());
    document.addEventListener("visibilitychange", () => this.visibilityChange());
    document.addEventListener('keydown', this.keyDown, true);
    
    this.screen.canvas.addEventListener('mousedown', this.mouseDown);
    this.screen.canvas.addEventListener('mouseup', this.mouseUp);
    this.screen.canvas.addEventListener('mousemove', this.mouseMove);
    this.screen.canvas.addEventListener('wheel', this.mouseWheel);
    
    this.screen.canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  keyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;

    if (e.key == ' ' ) {
      this.setPaused(!this.paused);
      e.preventDefault();
    }
    
    if (e.key == 'o') this.openSceneBrowser();

    if (e.key == 'z') this.history.back();

    if (e.key == 'y') this.history.forward();

    if (e.key == 'Escape') this.setMode(this.modes.manipulate);
    
    if (e.key == 'm') this.setMode(this.modes.move);
    
    if (e.key == 's') this.setMode(this.modes.source);
    
    if (e.key == 'l') this.setMode(this.modes.line);

    if (e.key == '-') this.setMode(this.modes.magnetMinus);
    
    if (e.key == '+' || e.key == '=') this.setMode(this.modes.magnetPlus);

    if (e.key == 'd') this.setMode(this.modes.delete);

    if (e.key == 'g') this.setGridEnabled(!this.gridEnabled);
    
    if (e.key == '[') this.setGridSize(this.gridSize / 2);
    
    if (e.key == ']') this.setGridSize(this.gridSize * 2);

    if (e.key == 'ArrowLeft') this.setSpeed(nextInSeries(this.scene.speed, -1, e.shiftKey));
    
    if (e.key == 'ArrowRight') this.setSpeed(nextInSeries(this.scene.speed, 1, e.shiftKey));
    
    if (e.key == 'ArrowDown') this.setGravity(nextInSeries(this.scene.gravity, -1, e.shiftKey));
    
    if (e.key == 'ArrowUp') this.setGravity(nextInSeries(this.scene.gravity, 1, e.shiftKey));

    if (e.key == '?') { 
      for (const pt of this.scene.points()) 
        console.log(pt, pt.owner.constructor.name)
    };
  }

  mouseDown = (e: MouseEvent) => {
    this.movedSinceMouseDown = false;

    if (e.button == 0) {
      if (this.mode == this.modes.manipulate) {
        if (this.hovered) {
          this.moving = this.hovered;
        }
        else {
          this.startLine();
        }
      }

      if (this.mode == this.modes.source) {
        this.scene.sources.push(new Source({xy:this.mouse.xy}));
        this.storeHistory();
      }

      if (this.mode == this.modes.line) {
        this.startLine();
      }

      if (this.mode == this.modes.magnetMinus) {
        this.scene.magnets.push(new Magnet({xy:this.mouse.xy, force:-100000}));
        this.storeHistory();
      }

      if (this.mode == this.modes.magnetPlus) {
        this.scene.magnets.push(new Magnet({xy:this.mouse.xy, force:+100000}));
        this.storeHistory();
      }

      if (this.mode == this.modes.move && this.hovered) {
        this.moving = this.hovered;
      }

      if (this.mode == this.modes.delete && this.hovered) {
        this.scene.deleteElement(this.hovered.owner);
        this.mouseMove(e);
        this.storeHistory();
      }
    }
    
    if (e.button == 2 && this.hovered) {
      this.scene.deleteElement(this.hovered.owner);
      this.mouseMove(e);
      this.storeHistory();
    }
  }

  mouseUp = (e: MouseEvent) => {
    if (e.button == 1 && !this.movedSinceMouseDown) {
      this.screen.smartResize(...this.scene.getBoundingBox());
    }

    filterArray(this.scene.lines, line => distance(...line.xyxy) > 5);
    this.moving = null;
    this.storeHistory();
  }

  mouseMove = (e:MouseEvent) => {
    this.movedSinceMouseDown = true;

    const mouseBeforeSnap = this.screen.toData(e.clientX, e.clientY);
    this.mouse = this.gridEnabled ? 
      new Vec2(
        snapToGrid(mouseBeforeSnap.x, this.gridSize), 
        snapToGrid(mouseBeforeSnap.y, this.gridSize)
      ) : mouseBeforeSnap;
    document.title = `${this.mouse.x|0} ${this.mouse.y|0}`;

    this.hovered = null;
    if (this.mode == this.modes.manipulate || this.mode == this.modes.move || this.mode == this.modes.delete) {
      let minDistance = 20;
      for (const p of this.scene.points()) {
        const dst = distance(...mouseBeforeSnap.xy, ...p.xy);
        if (minDistance > dst) {
          minDistance = dst;
          this.hovered = p;
        }
      }
    }

    if (this.moving) {
      this.moving.x = this.mouse.x;
      this.moving.y = this.mouse.y;
    }

    if (e.buttons & 4) {
      const mouse0 = this.screen.toData(e.clientX - e.movementX, e.clientY - e.movementY);
      this.screen.dataX0 -= mouseBeforeSnap.x - mouse0.x;
      this.screen.dataY0 -= mouseBeforeSnap.y - mouse0.y;
      this.screen.updateTransform();
    }
  }

  mouseWheel = (e: WheelEvent) => {
    this.screen.dataHeight *= 1.1 ** (e.deltaY > 0 ? 1 : -1);
    const d1 = this.screen.toData(e.clientX, e.clientY);
    this.screen.updateTransform();
    const d2 = this.screen.toData(e.clientX, e.clientY);
    this.screen.dataX0 -= d2.x - d1.x;
    this.screen.dataY0 -= d2.y - d1.y;
    this.screen.updateTransform();
  }

  visibilityChange() {
    this.updateAudioState();
    if (document.hidden) {
      localStorage.setItem('state', JSON.stringify(this.scene));
      localStorage.setItem('soundEnabled', this.soundEnabled.toString());
      localStorage.setItem('gridEnabled', this.gridEnabled.toString());
      localStorage.setItem('gridSize', this.gridSize.toString());
    }
  }

  updateAudioState() {
    Audio.setEnabled(this.soundEnabled && !document.hidden);
  }

  setSceneFromString(str: string) {
    this.scene.setFromString(str);
    this.refreshToolbar();

    if (!this.scene.sources.length)
      this.scene.sources.push(new Source({xy:[0, 950]}));
    
    const box = this.scene.getBoundingBox();
    this.screen.resizeToBox(...box);

    this.storeHistory();
  }
  
  storeHistory() {
    this.history.store(this.scene.objectsToString());
  }
  
  refreshToolbar() {
    Icons.speed.value = this.scene.speed;
    Icons.gravity.value = this.scene.gravity;
  }

  setSpeed(value: number) {
    if (value < .01) value = .01;
    if (value > 100) value = 100;
    this.scene.speed = value;
    Icons.speed.value = value;
  }
  
  setGravity(value: number) {
    if (value < .01) value = 0;
    if (value > 100) value = 100;
    if (this.scene.gravity == 0 && value > 0) value = .01;
    this.scene.gravity = value;
    Icons.gravity.value = value;
  }
  
  setGridEnabled(state: boolean) {
    this.gridEnabled = state;
    Icons.grid.enabled = state;
  }
  
  setGridSize(value: number) {
    if (!this.gridEnabled) return;
    if (value < 5 || value > 320) return;
    this.gridSize = value;
  }

  setMode(value: Icon) {
    this.mode = value;
    for (const key of Object.keys(this.modes)) {
      this.modes[key].enabled = (this.modes[key] == this.mode);
    }
  }

  openSceneBrowser() {
    SceneBrowser.open(scene => this.setSceneFromString(scene));
  }

  saveScene() {
    LocalStorage.saveScene(JSON.stringify(this.scene));
  }

  startLine() {
    const m = this.mouse;
    const line = new Line(m.x, m.y, m.x, m.y);
    this.scene.lines.push(line);
    this.moving = line.p2;
  }

  setSoundEnabled(state: boolean) {
    this.soundEnabled = state;
    Icons.sound.enabled = state;
    this.updateAudioState();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    Icons.play.visible = paused;
    Icons.pause.visible = !paused;
  }
  
  draw() {
    if (this.gridEnabled) this.drawGrid();
    const ctx = this.screen.ctx;
    if (!ctx) return;
    if (this.hovered) {
      ctx.fillStyle = 'red';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(this.hovered.x, this.hovered.y, 4, 0, 2*Math.PI);
      ctx.fill();      
    }
  }
  
  drawGrid() {
    const [minx, miny, maxx, maxy] = this.screen.getBoundingBox();
    const size = this.gridSize;
    const ctx = this.screen.ctx;
    if (!ctx) return;
    ctx.fillStyle = 'grey';
    for (let x = snapToGrid(minx, size); x <= maxx; x += size) {
      for (let y = snapToGrid(miny, size); y <= maxy; y += size) {
        ctx.fillRect(x - .5, y - .5, 1, 1);
      }
    }
  }
}