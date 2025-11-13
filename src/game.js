import { Ball } from "./ball";
import { Source } from "./source";
import { hitSound } from "./sound";
import { filterArray } from "./util";
import { Line } from "./line";
import { Magnet } from "./magnet";
import { Physics } from "./physics";
import { Trace } from "./trace";

export class Game {
  constructor() {
    this.gravity = 1;
    this.airDrag = 1;
    this.frequency = 1;
    this.timeRate = 1;
    this.maxBalls = 0;

    this.trace = new Trace();

    this.balls = [];
    this.sources = [];
    this.lines = [];
    this.magnets = [];
  }

  setFromJSON(str) {
    if (!str) return;
    const parsed = JSON.parse(str);

    this.frequency = parsed.frequency;
    this.timeRate = parsed.timeRate;
    this.gravity = parsed.gravity;
    this.airDrag = parsed.airDrag;
    this.maxBalls = parsed.maxBalls;

    this.sources = parsed.sources?.map(Source.fromJSON) ?? [];
    this.lines = parsed.lines?.map(Line.fromJSON) ?? [];
    this.magnets = parsed.magnets?.map(Magnet.fromJSON) ?? [];
    this.trace.fromJSON(parsed.trace);
  }

  toJSON() {
    return {
      frequency: this.frequency, 
      timeRate: this.timeRate, 
      gravity: this.gravity,
      airDrag: this.airDrag,
      maxBalls: this.maxBalls,
      sources: this.sources, 
      lines: this.lines,
      magnets: this.magnets,
      trace: this.trace,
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

  deleteElement(element) {
    const notElement = item => item !== element;

    this.lines = this.lines.filter(notElement);
    this.sources = this.sources.filter(notElement);
    this.magnets = this.magnets.filter(notElement);
  }

  updateSources(dt) { 
    for (const source of this.sources) source.update(
      dt * this.timeRate,
      1 / this.frequency, 
      (x, y, t) => { if (!this.maxBalls || this.balls.length < this.maxBalls) this.balls.push(new Ball(x, y, t)); }
    );
  }

  updateBalls(dt) { 
    const physics = new Physics(this.gravity, this.airDrag, this.lines, this.magnets);
    for (const ball of this.balls) ball.move(
      dt * this.timeRate, 
      physics, 
      speed => hitSound(speed)
    );
  }

  removeOffscreenBalls(width, height) { 
    filterArray(
      this.balls, 
      ball => ball.p.x >= 0 && ball.p.x < width && ball.p.y >= 0 && ball.p.y < height
    );
  }

  draw(ctx) {
    for (const source of this.sources) source.draw(ctx);
    for (const magnet of this.magnets) magnet.draw(ctx);
    for (const line of this.lines) line.draw(ctx);
    for (const ball of this.balls) ball.draw(ctx);
  }

  drawbg(ctx) {
    if (!this.trace.draw) return;
    ctx.strokeStyle = this.trace.color;
    ctx.lineWidth = this.trace.width;
    for (const ball of this.balls) ball.drawbg(ctx);
  }
}