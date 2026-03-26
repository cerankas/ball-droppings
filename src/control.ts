import { Line } from "./line";
import { distance, snapToGrid } from "./math";
import { filterArray } from "./util";
import { Vec2 } from "./vec2";
// @ts-ignore
import { Pane } from 'https://cdn.jsdelivr.net/npm/tweakpane@4.0.5/dist/tweakpane.min.js';
import { Source } from "./source";
import { Magnet } from "./magnet";
import { Audio } from "./audio";
import { SceneBrowser } from "./sceneBrowser";
import { LocalStorage } from "./localStorage";
import { Game } from "./game";
import { Screen } from "./screen";
import { Point } from "./point";

export class Control {
  game: Game;
  screen: Screen;
  paused: boolean;
  muted: boolean;
  sourcesPaused: boolean;
  moving: Point|null;
  hovered: Point|null;
  mouse: Vec2;
  gui: any;
  guiZeroState: any;
  muteButton: any;
  sourcesPauseButton: any;
  pauseButton: any;
  movedSinceMouseDown = false;

  constructor(game: Game, screen: Screen) {
    this.game = game;
    this.screen = screen;

    this.paused = true;

    this.muted = false;

    this.sourcesPaused = false;

    this.moving = null;
    this.hovered = null;
    this.mouse = new Vec2(0,0);

    this.setupGui();
    this.setupEvents();
  }

  loadFromLocalStorage(id='state') {
    this.game.setFromJSON(localStorage.getItem(id));
    this.gui.refresh();
    if (!this.game.sources.length)
      this.game.sources.push(new Source({xy:[0, 950]}));
    
    const box = this.game.getBoundingBox();
    this.screen.resizeToBox(...box);
  }
  
  saveToLocalStorage(id='state') {
    localStorage.setItem(id, JSON.stringify(this.game));
  }

  setupGui() {
    this.gui = new Pane({title: 'Menu', expanded: true});

    this.gui.addBinding(this.game, 'timeRate', { min: .125, max: 8, label: 'Sim Speed' });
    this.gui.addBinding(this.game, 'gravity', { min: .125, max: 8, label: 'Gravity ' });
    this.gui.addBinding(this.game, 'frequency', { min: .125, max: 8, label: 'Src Freq' });
    
    const trace = this.gui.addFolder({title: 'Traces', expanded: false});
    trace.addBinding(this.game.trace, 'draw');
    trace.addBinding(this.game.trace, 'color', { picker: 'inline', expanded: false });
    trace.addBinding(this.game.trace, 'width');
    
    this.guiZeroState = this.gui.exportState();
    

    const clear = this.gui.addFolder({title: 'Clear', expanded: false});

    clear.addButton({title: 'Reset parameters'}).on('click', () => { this.gui.importState(this.guiZeroState); });
    clear.addButton({title: 'Clear sources'}).on('click', () => { this.game.sources = []; this.saveState(); });
    clear.addButton({title: 'Clear lines'}).on('click', () => { this.game.lines = []; this.saveState(); });
    clear.addButton({title: 'Clear magnets'}).on('click', () => { this.game.magnets = []; this.saveState(); });
    clear.addButton({title: 'Clear balls'}).on('click', () => { this.game.balls = []; this.saveState(); });
    clear.addButton({title: 'Clear everything'}).on('click', () => { this.game.sources = []; this.game.lines = []; this.game.magnets = []; this.game.balls = []; this.saveState(); });

    this.gui.addButton({title: 'Load'}).on('click', () => SceneBrowser.open(scene => this.game.setFromJSON(scene)));
    this.gui.addButton({title: 'Save'}).on('click', () => LocalStorage.saveScene(JSON.stringify(this.game)));

    this.muteButton = this.gui.addButton({title: ''}).on('click', () => { this.setAudioMuted(!this.muted); });
    this.setAudioMuted(this.muted);

    this.sourcesPauseButton = this.gui.addButton({title: ''}).on('click', () => { this.setSourcesPaused(!this.sourcesPaused); });
    this.setSourcesPaused(this.sourcesPaused);

    this.pauseButton = this.gui.addButton({title: ''}).on('click', () => { this.setPaused(!this.paused); });
    this.setPaused(this.paused);

    this.gui.on('change', this.saveState);
  }

  setupEvents() {
    window.addEventListener('resize', this.resize);
    document.addEventListener('keydown', this.keyDown, true);
    document.addEventListener("visibilitychange", this.updateAudioState.bind(this));
    
    this.screen.canvas.addEventListener('mousedown', this.mouseDown);
    this.screen.canvas.addEventListener('mouseup', this.mouseUp);
    this.screen.canvas.addEventListener('mousemove', this.mouseMove);
    this.screen.canvas.addEventListener('wheel', this.mouseWheel);
    
    this.screen.canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  resize = () => {
    this.screen.handleWindowResize();
  }

  keyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;

    if (e.key == ' ' ) {
      this.setPaused(!this.paused);
      e.preventDefault();
    }
    
    if (e.key == 'Enter' ) {
      this.setSourcesPaused(!this.sourcesPaused);
      e.preventDefault();
    }
    
    if (e.key == 'm' ) {
      this.setAudioMuted(!this.muted);
    }
    
    if (e.key == 'o') {
      this.game.sources.push(new Source({xy:this.mouse.xy}));
      this.saveState();
    }
    
    if (e.key == '-') {
      this.game.magnets.push(new Magnet({xy:this.mouse.xy, force:-100000}));
      this.saveState();
    }
    
    if (e.key == '+' || e.key == '=') {
      this.game.magnets.push(new Magnet({xy:this.mouse.xy, force:+100000}));
      this.saveState();
    }

    if (e.key == 'g') {
      this.game.gridEnabled = !this.game.gridEnabled;
      this.saveState();
    }
    
    if (e.key == '[') {
      if (!this.game.gridEnabled) return;
      this.game.gridSize /= 2;
      this.saveState();
    }

    if (e.key == ']') {
      if (!this.game.gridEnabled) return;
      this.game.gridSize *= 2;
      this.saveState();
    }

    if (e.key == 'ArrowLeft' && this.game.timeRate > .125) {
      this.game.timeRate /= 2;
      this.saveState();
    }

    if (e.key == 'ArrowRight' && this.game.timeRate < 8) {
      this.game.timeRate *= 2;
      this.saveState();
    }

    if (e.key == 'ArrowDown' && this.game.gravity > .125) {
      this.game.gravity /= 2;
      this.saveState();
    }

    if (e.key == 'ArrowUp' && this.game.gravity < 8) {
      this.game.gravity *= 2;
      this.saveState();
    }

    if ('<,'.includes(e.key) && this.game.frequency > .125) {
      this.game.frequency /= 2;
      this.saveState();
    }

    if ('>.'.includes(e.key) && this.game.frequency < 8) {
      this.game.frequency *= 2;
      this.saveState();
    }

    if (e.key == '?') { 
      for (const pt of this.game.points()) 
        console.log(pt, pt.owner.constructor.name)
    };
  }

  mouseDown = (e: MouseEvent) => {
    this.movedSinceMouseDown = false;

    if (e.button == 0) {
      if (this.hovered) {
        this.moving = this.hovered;
      }
      else {
        const m = this.mouse;
        const line = new Line(m.x, m.y, m.x, m.y);
        this.game.lines.push(line);
        this.moving = line.p2;
      }
    }
    
    if (e.button == 2 && this.hovered) {
      this.game.deleteElement(this.hovered.owner);
      this.mouseMove(e);
      this.saveState();
    }
  }

  mouseUp = (e: MouseEvent) => {
    if (e.button == 1 && !this.movedSinceMouseDown) {
      this.screen.smartResize(...this.game.getBoundingBox());
    }

    filterArray(this.game.lines, line => distance(...line.xyxy) > 5);
    if (this.moving) this.saveState();
    this.moving = null;
  }

  mouseMove = (e:MouseEvent) => {
    this.movedSinceMouseDown = true;

    const mouseBeforeSnap = this.screen.toData(e.clientX, e.clientY);
    this.mouse = this.game.gridEnabled ? 
      new Vec2(
        snapToGrid(mouseBeforeSnap.x, this.game.gridSize), 
        snapToGrid(mouseBeforeSnap.y, this.game.gridSize)
      ) : mouseBeforeSnap;
    document.title = `${this.mouse.x|0} ${this.mouse.y|0}`;

    this.hovered = null;
    let minDistance = 20;
    for (const p of this.game.points()) {
      const dst = distance(...mouseBeforeSnap.xy, ...p.xy);
      if (minDistance > dst) {
        minDistance = dst;
        this.hovered = p;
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

  setAudioMuted(muted: boolean) {
    this.muted = muted;
    this.muteButton.title = this.muted ? 'Unmute [m]' : 'Mute [m]';
    this.updateAudioState();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.pauseButton.title = paused ? 'Start simulation [space]' : "Pause simulation [space]";
  }
  
  setSourcesPaused(paused: boolean) {
    this.sourcesPaused = paused;
    this.sourcesPauseButton.title = paused ? 'Start all sources [Enter]' : "Pause all sources [Enter]";
  }

  updateAudioState() {
    Audio.setEnabled(!this.muted && !document.hidden);
  }

  saveState = () => {
    this.saveToLocalStorage()
    this.gui.refresh();
  }

  draw() {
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
}