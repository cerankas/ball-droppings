import { Ball } from "./ball";
import { Source } from "./source";
import { Audio } from "./audio";
import { filterArray } from "./util";
import { Line } from "./line";
import { Magnet } from "./magnet";
import { Physics } from "./physics";
import { Trace } from "./trace";
import { inBoundingBox, intersectTwoLineSegments } from "./math";
import { Screen } from "./screen";

export class Scene {
  gravity = 1;
  speed = 1;
  trace = new Trace();
  balls: Ball[] = [];
  sources: Source[] = [];
  lines: Line[] = [];
  magnets: Magnet[] = [];

  constructor(public screen: Screen) {}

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

  *objects() {
    for (const line of this.lines) yield line;
    for (const magnet of this.magnets) yield magnet;
    for (const source of this.sources) yield source;
  }

  *selectedPoints() {
    for (const p of this.points()) if (p.owner.selected) yield p;
  }

  *hoveredPoints() {
    for (const p of this.points()) if (p.owner.hovered) yield p;
  }

  *selectedObjects() {
    for (const object of this.objects()) if (object.selected) yield object;
  }

  *hoveredObjects() {
    for (const object of this.objects()) if (object.hovered) yield object;
  }

  *hasSelected() {
    for (const p of this.points()) if (p.owner.selected) return true;
    return false;
  }

  hasHovered() {
    for (const p of this.points()) if (p.owner.hovered) return true;
    return false;
  }

  clearSelected() {
    for (const object of this.objects()) object.selected = false;
  }

  clearHovered() {
    for (const object of this.objects()) object.hovered = false;
  }

  deleteSelected() {
    for (const object of this.objects()) {
      if (object.selected) this.deleteObject(object);
    }
  }

  deleteHovered() {
    for (const object of this.objects()) {
      if (object.hovered) this.deleteObject(object);
    }
  }

  cloneSelected() {
    for (const object of this.selectedObjects()) this.cloneObject(object);
  }

  cloneObject(object:Source|Magnet|Line) {
    const cloned = object.clone();
    if (cloned instanceof Source) this.sources.push(cloned);
    if (cloned instanceof Magnet) this.magnets.push(cloned);
    if (cloned instanceof Line) this.lines.push(cloned);
  }

  selectInBoundingBox(x1: number, y1: number, x2: number, y2: number) {
    const minx = Math.min(x1, x2);
    const maxx = Math.max(x1, x2);
    const miny = Math.min(y1, y2);
    const maxy = Math.max(y1, y2);
    for (const p of this.points()) {
      if (inBoundingBox(...p.xy, minx, miny, maxx, maxy)) p.owner.selected = true;
    }
    for (const l of this.lines) {
      if (
        intersectTwoLineSegments(...l.xyxy, x1, y1, x2, y1) ||
        intersectTwoLineSegments(...l.xyxy, x1, y2, x2, y2) ||
        intersectTwoLineSegments(...l.xyxy, x1, y1, x1, y2) ||
        intersectTwoLineSegments(...l.xyxy, x2, y1, x2, y2)
      ) l.selected = true;
    }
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

  deleteObject(objectForDeletion:Source|Magnet|Line) {
    const notForDeletion = (object:Source|Magnet|Line) => object !== objectForDeletion;

    this.lines = this.lines.filter(notForDeletion);
    this.sources = this.sources.filter(notForDeletion);
    this.magnets = this.magnets.filter(notForDeletion);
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