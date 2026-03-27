import { Ball } from "./ball";
import { Source } from "./source";
import { Audio } from "./audio";
import { filterArray } from "./util";
import { Line } from "./line";
import { Magnet } from "./magnet";
import { Physics } from "./physics";
import { Trace } from "./trace";
import { inBoundingBox, snapToGrid } from "./math";
import { Screen } from "./screen";

export class Scene {
  screen: Screen;
  gravity: number;
  frequency: number;
  timeRate: number;
  trace: Trace;
  balls: Ball[];
  sources: Source[];
  lines: Line[];
  magnets: Magnet[];
  gridEnabled: boolean;
  gridSize: number;

  constructor(screen: Screen) {
    this.screen = screen;

    this.gravity = 1;
    this.frequency = 1;
    this.timeRate = 1;

    this.trace = new Trace();

    this.balls = [];
    this.sources = [];
    this.lines = [];
    this.magnets = [];

    this.gridEnabled = false;
    this.gridSize = 50;
  }

  setFromJSON(str: string | null) {
    if (!str) return;
    const parsed = JSON.parse(str);

    this.frequency = parsed.frequency;
    this.timeRate = parsed.timeRate;
    this.gravity = parsed.gravity;

    this.sources = parsed.sources?.map(Source.fromJSON) ?? [];
    this.lines = parsed.lines?.map(Line.fromJSON) ?? [];
    this.magnets = parsed.magnets?.map(Magnet.fromJSON) ?? [];
    this.trace.setFromJSON(parsed.trace);
    this.balls = [];

    this.gridEnabled = parsed?.gridEnabled ?? false;
    this.gridSize = parsed?.gridSize ?? 50;
  }

  toJSON() {
    return {
      frequency: this.frequency, 
      timeRate: this.timeRate, 
      gravity: this.gravity,
      sources: this.sources, 
      lines: this.lines,
      magnets: this.magnets,
      trace: this.trace,
      gridEnabled: this.gridEnabled,
      gridSize: this.gridSize,
    };
  }

  *points() {
    for (const line of this.lines) {
      yield line.p1;
      yield line.p2;
    }
    for (const magnet of this.magnets) yield magnet.p;
    for (const source of this.sources) yield source.p;
  }

  getBoundingBox(): [number, number, number, number] {
    let minx = 1e10, miny = 1e10, maxx = -1e10, maxy = -1e10;
    for (const p of this.points()) {
      if (minx > p.x) minx = p.x;
      if (miny > p.y) miny = p.y;
      if (maxx < p.x) maxx = p.x;
      if (maxy < p.y) maxy = p.y;
    }
    if (maxx < -minx) maxx = -minx;
    return [minx, miny, maxx, maxy];
  }

  deleteElement(element:any) {
    const notElement = (item:any) => item !== element;

    this.lines = this.lines.filter(notElement);
    this.sources = this.sources.filter(notElement);
    this.magnets = this.magnets.filter(notElement);
  }

  updateSources(dt: number) { 
    for (const source of this.sources) source.update(
      dt * this.timeRate,
      1 / this.frequency, 
      (x, y, t) => { this.balls.push(new Ball(x, y, t)); }
    );
  }

  updateBalls(dt: number) { 
    const boundingBox = this.screen.getBoundingBox();
    const physics = new Physics(this.gravity, this.lines, this.magnets);
    for (const ball of this.balls) ball.move(
      dt * this.timeRate, 
      physics, 
      inBoundingBox(...ball.p.xy, ...boundingBox) ? speed => Audio.playHit(speed) : () => {}
    );
  }

  playBallSounds() {
    const boundingBox = this.screen.getBoundingBox();
    for (const ball of this.balls) {
      if (!inBoundingBox(...ball.p.xy, ...boundingBox)) continue;
      const v = Math.hypot(ball.v.x, ball.v.y);
      Audio.playSynth(ball.id, 100 + Math.abs(ball.p.x), 10 + Math.abs(ball.p.y/100), v/10000);
    }
  }

  removeOffscreenBalls() {
    const max = 5000;
    filterArray(this.balls, ball => inBoundingBox(...ball.p.xy, -max, -max, max, max));
  }

  draw() {
    const ctx = this.screen.ctx;
    if (!ctx) return;
    this.screen.clear();
    this.drawTraces();
    if (this.gridEnabled) this.drawGrid();
    for (const source of this.sources) source.draw(ctx);
    for (const magnet of this.magnets) magnet.draw(ctx);
    for (const line of this.lines) line.draw(ctx);
    for (const ball of this.balls) ball.draw(ctx);
  }

  drawTraces() {
    if (!this.trace.draw) return;
    const ctx = this.screen.ctx;
    if (!ctx) return;
    ctx.strokeStyle = this.trace.color;
    ctx.lineWidth = this.trace.width;
    for (const ball of this.balls) ball.drawTrace(ctx);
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

  simulate(dt: number) {
    this.updateSources(dt);
    this.updateBalls(dt);
    this.playBallSounds();
    this.removeOffscreenBalls();
  }
}