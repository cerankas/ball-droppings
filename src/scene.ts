import { Ball } from "./ball";
import { Source } from "./source";
import { Audio } from "./audio";
import { filterArray } from "./util";
import { Line } from "./line";
import { Magnet } from "./magnet";
import { Physics } from "./physics";
import { Trace } from "./trace";
import { inBoundingBox } from "./math";
import { Screen } from "./screen";

export class Scene {
  screen: Screen;
  gravity: number;
  speed: number;
  trace: Trace;
  balls: Ball[];
  sources: Source[];
  lines: Line[];
  magnets: Magnet[];

  constructor(screen: Screen) {
    this.screen = screen;

    this.gravity = 1;
    this.speed = 1;

    this.trace = new Trace();

    this.balls = [];
    this.sources = [];
    this.lines = [];
    this.magnets = [];
  }

  setFromString(str: string) {
    const parsed = str ? JSON.parse(str) : {};

    this.speed = parsed.speed ?? 1;
    this.gravity = parsed.gravity ?? 1;

    this.sources = parsed.sources?.map(Source.fromJSON) ?? [];
    this.lines = parsed.lines?.map(Line.fromJSON) ?? [];
    this.magnets = parsed.magnets?.map(Magnet.fromJSON) ?? [];
    this.trace = Trace.fromJSON(parsed.trace);
    this.balls = [];
  }

  toJSON() {
    return {
      speed: this.speed, 
      gravity: this.gravity,
      sources: this.sources, 
      lines: this.lines,
      magnets: this.magnets,
      trace: this.trace,
    };
  }

  setObjectsFromString(data: string) {
    const parsed = JSON.parse(data);
    this.sources = parsed.sources.map(Source.fromJSON);
    this.lines = parsed.lines.map(Line.fromJSON);
    this.magnets = parsed.magnets.map(Magnet.fromJSON);
  }

  objectsToString() {
    return JSON.stringify({
      sources: this.sources,
      lines: this.lines,
      magnets: this.magnets,
    });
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
      dt * this.speed,
      (x, y, t) => { this.balls.push(new Ball(x, y, t)); }
    );
  }

  updateBalls(dt: number) { 
    const boundingBox = this.screen.getBoundingBox();
    const physics = new Physics(this.gravity, this.lines, this.magnets);
    for (const ball of this.balls) ball.move(
      dt * this.speed, 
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

  simulate(dt: number) {
    this.updateSources(dt);
    this.updateBalls(dt);
    this.playBallSounds();
    this.removeOffscreenBalls();
  }
}