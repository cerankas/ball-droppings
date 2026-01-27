import { atan, distance, calculateReflectedAngle, intersectTwoLineSegments } from "./math";
import { Vec2 } from "./vec2";
import { SynthSound } from "./sound";

export class Ball {
  constructor(x, y, t = 0) {
    this.p = new Vec2(x,y);
    this.v = new Vec2(0,0);
    this.r0 = 3;
    this.r = 0;
    this.t = t;
    this.trace = [];
    this.traceLen = 10000; // [ms]
    this.synth = new SynthSound();
  }

  move(dt, physics, onHit) {
    this.r = Math.max(this.r - dt * 50, 0);
    this.t += dt;
    const step = .001;
    while (this.t > 0) {
      physics.movePoint(step, this.p, this.v, (speed, line) => { onHit(speed); line.hit(); this.r = 8; });
      this.trace.push(this.p.xy);
      this.t -= step;
    }
    const excess = this.trace.length - 2000;
    if (excess > 0) this.trace.splice(0, excess);
    const v = (this.v.x ** 2 + this.v.y ** 2) ** .5;
    this.synth.update(100 + Math.abs(this.p.x), 10 + Math.abs(this.p.y/100), v/10000);
  }

  draw(ctx) {
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(this.p.x, this.p.y, this.r0 + this.r, 0, 2*Math.PI);
    ctx.fill();
  }

  drawTrace(ctx) {
    if (!this.trace.length) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(...this.trace[0]);
    // for (const p of this.trace) ctx.lineTo(...p);
    ctx.strokeStyle = `rgb(0 0 0)`;
    ctx.lineWidth = 2;
    let l = -1;
    for (let i = 0; i < this.trace.length; i++) {
      ctx.lineTo(...this.trace[i])
      let j =  Math.floor(i * 255 / this.trace.length);
      if (l != j) {
        l = j;
        ctx.stroke();
        ctx.strokeStyle = `rgb(0 ${255 * i / this.trace.length} 0)`;
        ctx.beginPath();
        ctx.moveTo(...this.trace[i])
      }
    }
    ctx.stroke();
    ctx.restore();
  }
}