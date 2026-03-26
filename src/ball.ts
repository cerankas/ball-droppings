import { Line } from "./line";
import { Physics } from "./physics";
import { Vec2 } from "./vec2";

export class Ball {
  id: symbol;
  p: Vec2;
  v: Vec2;
  r0: number;
  r: number;
  t: number;
  trace: [number, number][];
  traceLen: number;

  constructor(x:number, y:number, t = 0) {
    this.id = Symbol();
    this.p = new Vec2(x,y);
    this.v = new Vec2(0,0);
    this.r0 = 3;
    this.r = 0;
    this.t = t;
    this.trace = [];
    this.traceLen = 10000; // [ms]
  }

  move(dt:number, physics:Physics, onHit:(speed:number)=>void) {
    this.r = Math.max(this.r - dt * 50, 0);
    this.t += dt;
    const step = .001;
    while (this.t > 0) {
      physics.movePoint(step, this.p, this.v, (speed:number, line:Line) => { onHit(speed); line.hit(); this.r = 8; });
      this.trace.push(this.p.xy);
      this.t -= step;
    }
    const excess = this.trace.length - 2000;
    if (excess > 0) this.trace.splice(0, excess);
  }

  draw(ctx:CanvasRenderingContext2D) {
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(this.p.x, this.p.y, this.r0 + this.r, 0, 2*Math.PI);
    ctx.fill();
  }

  drawTrace(ctx:CanvasRenderingContext2D) {
    if (!this.trace.length) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(...this.trace[0]);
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