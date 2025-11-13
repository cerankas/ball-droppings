import { atan, distance, calculateReflectedAngle, intersectTwoLineSegments } from "./math";
import { Vec2 } from "./vec2";

export class Ball {
  constructor(x, y, t = 0) {
    this.p = new Vec2(x,y);
    this.v = new Vec2(0,0);
    this.r0 = 3;
    this.r = 0;
    this.t = t;
    this.trace = [];
  }

  move(dt, physics, onHit) {
    this.r = Math.max(this.r - dt * 50, 0);
    this.t += dt;
    const step = .001;
    this.trace = [this.p.xy];
    while (this.t > 0) {
      physics.movePoint(step, this.p, this.v, (speed, line) => { onHit(speed); line.hit(); this.r = 8; });
      this.trace.push(this.p.xy);
      this.t -= step;
    }
  }

  draw(ctx) {
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(this.p.x, this.p.y, this.r0 + this.r, 0, 2*Math.PI);
    ctx.fill();
  }

  drawbg(ctx) {
    if (!this.trace.length) return;
    // ctx.strokeStyle = 'rgb(50 0 0 / 1 )';
    // ctx.strokeStyle = '#ff000010';
    // ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(...this.trace.shift());
    while (this.trace.length) ctx.lineTo(...this.trace.shift());
    ctx.stroke();
    this.trace = [];
  }

  drawbg_(ctx) {
    if (!this.trace.length) return;
    ctx.strokeStyle = 'rgb(255 0 0 / .1 )';
    ctx.lineWidth = 500 / (10 + distance(...this.trace[0], ...this.trace[this.trace.length-1]));
    // ctx.strokeStyle = 'gray';
    ctx.beginPath();
    ctx.moveTo(...this.trace.shift());
    while (this.trace.length) ctx.lineTo(...this.trace.shift());
    ctx.stroke();
    this.trace = [];
  }
}