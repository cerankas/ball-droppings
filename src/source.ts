import { Point } from "./point";

export class Source {
  p: Point;
  frequency: number;
  r: number;
  t: number;
  paused = false;
  hovered = false;
  selected = false;

  constructor(data: Partial<ReturnType<Source['toJSON']>>) {
    if (!data.xy) throw Error;
    this.p = new Point(...data.xy, this);
    this.frequency = data.frequency ?? 1;
    this.r = data.r ?? 5;
    this.t = 0;
  }

  static fromJSON(data: ReturnType<Source['toJSON']>) {
    return new Source(data);
  }

  toJSON() {
    return {xy: this.xy, frequency: this.frequency, r: this.r}
  }

  clone() {
    return new Source(this.toJSON());
  }

  get xy() { return this.p.xy; }

  update(dt:number, spawn:(x:number, y:number, t:number)=>void) {
    if (this.paused) return;
    this.t += dt * this.frequency;
    while (this.t >= 0) {
      spawn(...this.xy, this.t);
      this.t -= 1;
    }
  }

  draw(ctx:CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(...this.xy);

    ctx.strokeStyle = this.selected ? 'orange' : 'white';
    ctx.lineWidth = this.hovered ? 3 : 1;
    ctx.beginPath();
    ctx.arc(0, 0, this.r, 0, 2*Math.PI);
    ctx.stroke();

    if (!this.paused) {
      // not paused
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, this.r - 2, .5 * Math.PI, (.25 - this.t) * 2*Math.PI, true);
      ctx.lineTo(0, 0);
      ctx.fill();
    }
    else {
      // paused
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'white';
      ctx.beginPath();
      
      const x = this.r / 3;
      const y = this.r / 2;
      
      ctx.moveTo(-x, -y);
      ctx.lineTo(-x,  y);

      ctx.moveTo( x, -y);
      ctx.lineTo( x,  y);
      
      ctx.stroke();
    }

    ctx.restore();
  }
}