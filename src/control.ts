import { Line } from "./line";
import { distance, distanceToLineSegment, nextInSeries, snapToGrid } from "./math";
import { filterArray } from "./util";
import { Vec2 } from "./vec2";
import { Source } from "./source";
import { Magnet } from "./magnet";
import { Audio } from "./audio";
import { SceneBrowser } from "./sceneBrowser";
import { LocalStorage } from "./localStorage";
import { Scene } from "./scene";
import { Point } from "./point";
import { Icon, Icons } from "./icons";
import { History } from "./history";
import { Properties } from "./properties";

export class Control {
  scene: Scene;
  paused: boolean;
  soundEnabled: boolean;
  gridEnabled: boolean;
  gridSize: number;
  moving: Point[] = [];
  hoveredPoint: Point|null = null;
  hoveredObject: Source|Line|Magnet|null = null;
  mouse = new Vec2(0,0);
  lastMouse = new Vec2(0,0);
  movedSinceMouseDown = false;
  canStartDragging = false;
  selectionRect: [Point,Point]|null = null;
  modes: {[id:string]:Icon} = {
    manipulate: Icons.manipulate,
    line: Icons.line,
    source: Icons.source,
    magnetPlus: Icons.magnetPlus,
    magnetMinus: Icons.magnetMinus,
    delete: Icons.delete,
  }
  mode = this.modes.manipulate;
  history = new History((data: ReturnType<Scene['objectsToString']>) => this.scene.setObjectsFromString(data));
  properties = new Properties();

  get screen() { return this.scene.screen; }

  constructor(scene: Scene) {
    this.scene = scene;

    this.paused = true;

    this.soundEnabled = (localStorage.getItem('soundEnabled') ?? 'true') == 'true';
    this.updateAudioState();

    this.gridEnabled = (localStorage.getItem('gridEnabled') ?? 'false') == 'true';
    this.gridSize = parseFloat(localStorage.getItem('gridSize') ?? '50');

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
    document.addEventListener('contextmenu', e => e.preventDefault());
    
    this.screen.canvas.addEventListener('mousedown', this.mouseDown);
    this.screen.canvas.addEventListener('mouseup', this.mouseUp);
    window.addEventListener('mouseup', this.windowMouseUp);
    window.addEventListener('mousemove', this.mouseMove);
    this.screen.canvas.addEventListener('wheel', this.mouseWheel);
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
    if (!this.moving.length) this.movedSinceMouseDown = false;
    this.canStartDragging = true;

    if (e.button == 0) {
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

      if (this.mode == this.modes.delete && this.hoveredObject) {
        this.scene.deleteObject(this.hoveredObject);
        this.mouseMove(e);
        this.storeHistory();
      }
    }    
  }

  mouseUp = (e: MouseEvent) => {
    this.canStartDragging = false;
    
    if (this.movedSinceMouseDown) return;

    if (e.button == 0 && this.mode == this.modes.manipulate) {
      if (e.shiftKey && this.hoveredObject) {
        this.hoveredObject.selected = !this.hoveredObject.selected;
        this.updateProperties();
      }
      if (!e.shiftKey && !e.ctrlKey) {
        this.scene.clearSelected();
        if (this.hoveredObject) this.hoveredObject.selected = true;
        this.updateProperties();
      }
    }

    if (e.button == 1) {
      this.screen.smartResize(...this.scene.getBoundingBox());
    }

    if (e.button == 2) {
      if (this.hoveredObject) {
        if (this.hoveredObject.selected) this.scene.deleteSelected();
        else this.scene.deleteHovered();
        this.storeHistory();
      }
      this.scene.clearSelected();
      this.updateProperties();
      this.mouseMove(e);
    }
  }

  windowMouseUp = () => {
    this.canStartDragging = false;

    if (this.movedSinceMouseDown) { // end of drag
      if (this.selectionRect) {
        this.scene.selectInBoundingBox(...this.selectionRect[0].xy, ...this.selectionRect[1].xy);
        this.selectionRect = null;
      }
      filterArray(this.scene.lines, line => distance(...line.xyxy) > 5);
      this.moving = [];
      this.storeHistory();
      return;
    }
  }


  mouseMove = (e:MouseEvent) => {
    this.movedSinceMouseDown = true;

    const mouseBeforeSnap = this.screen.toData(e.clientX, e.clientY);
    this.mouse = this.gridEnabled ? 
      new Vec2(
        snapToGrid(mouseBeforeSnap.x, this.gridSize), 
        snapToGrid(mouseBeforeSnap.y, this.gridSize)
      ) : mouseBeforeSnap;

    if (!this.moving.length && this.mode == this.modes.manipulate && e.buttons & 1 && this.canStartDragging) {
      if (this.hoveredObject) { // an object is hovered
        if (!this.hoveredObject.selected) { // hovered object is not selected
          this.scene.clearSelected();
          if (e.ctrlKey && !this.hoveredPoint) this.scene.cloneObject(this.hoveredObject);
          this.moving = this.hoveredPoint ? [this.hoveredPoint] : [...this.scene.hoveredPoints()];
          this.updateProperties();
        }
        else { // hovered object is selected
          if (e.ctrlKey) this.scene.cloneSelected();
          this.moving = [...this.scene.selectedPoints()];
        }
      }
      else { // no object is hovered
        if (!e.shiftKey) { // shift not pressed
          this.startLine();
        }
        else { // shift pressed
          this.selectionRect = [new Point(...mouseBeforeSnap.xy,null), new Point(...mouseBeforeSnap.xy,null)];
          this.moving = [this.selectionRect[1]];
        }
      }
    }

    this.hoveredPoint = null;
    this.hoveredObject = null;
    this.scene.clearHovered();
    if ((this.mode == this.modes.manipulate || this.mode == this.modes.delete) && !this.moving.length) {
      let minDistance = 20;
      
      for (const l of this.scene.lines) {
        const dst = distanceToLineSegment(...mouseBeforeSnap.xy, ...l.xyxy);
        if (minDistance > dst) {
          minDistance = dst;
          this.hoveredObject = l;
        }
      }
      
      for (const p of this.scene.points()) {
        const dst = distance(...mouseBeforeSnap.xy, ...p.xy);
        if (minDistance > dst) {
          minDistance = dst;
          this.hoveredObject = p.owner;
        }
      }

      if (this.hoveredObject instanceof Line && !this.hoveredObject.selected) {
        const line = this.hoveredObject;
        minDistance = 20;
        for (const p of line.points) {
          const dst = distance(...mouseBeforeSnap.xy, ...p.xy);
          if (minDistance > dst - .01) {
            minDistance = dst;
            this.hoveredPoint = p;
          }
        }
      }

      if (this.hoveredObject) this.hoveredObject.hovered = true;
    }

    const dx = this.mouse.x - this.lastMouse.x;
    const dy = this.mouse.y - this.lastMouse.y;
    if (this.selectionRect) {
      this.moving[0].x = mouseBeforeSnap.x;
      this.moving[0].y = mouseBeforeSnap.y;
    }
    else if (this.moving.length == 1) {
      this.moving[0].x = this.mouse.x;
      this.moving[0].y = this.mouse.y;
    }
    else {
      for (const point of this.moving) {
        point.x += dx;
        point.y += dy;
      }
    }
    this.lastMouse.x = this.mouse.x;
    this.lastMouse.y = this.mouse.y;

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

  updateProperties() {
    const selected = [...this.scene.selectedObjects()];
    if (selected.length != 1) {
      this.properties.hide();
      return;
    }
    this.properties.show(selected[0]);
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
    const line = new Line({xyxy: [m.x, m.y, m.x, m.y]});
    this.scene.lines.push(line);
    this.moving = [line.p2];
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
    if (this.hoveredPoint) {
      ctx.fillStyle = 'red';
      ctx.beginPath();
      ctx.arc(this.hoveredPoint.x, this.hoveredPoint.y, 4, 0, 2*Math.PI);
      ctx.fill();      
    }
    if (this.selectionRect) {
      ctx.lineWidth = 1;
      ctx.setLineDash([2,2]);
      ctx.strokeStyle = 'grey';
      const [[x1, y1], [x2, y2]] = [this.selectionRect[0].xy, this.selectionRect[1].xy];
      ctx.strokeRect(x1, y1, x2-x1, y2-y1);
      ctx.setLineDash([]);
    }
  }
  
  drawGrid() {
    const [minx, miny, maxx, maxy] = this.screen.getBoundingBox();
    const size = this.gridSize;
    const ctx = this.screen.ctx;
    ctx.fillStyle = 'grey';
    for (let x = snapToGrid(minx, size); x <= maxx; x += size) {
      for (let y = snapToGrid(miny, size); y <= maxy; y += size) {
        ctx.fillRect(x - .5, y - .5, 1, 1);
      }
    }
  }
}