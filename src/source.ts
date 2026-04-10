import { Point } from "./point";

export class Source {
  p: Point;
  frequency: number;
  r: number;
  t: number;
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
    const period = 1 / this.frequency;
    this.t -= dt;
    while (this.t > 2 * period) this.t -= period;
    if (this.t <= 0) {
      this.t += period;
      spawn(...this.xy, 0);
    }
  }

  draw(ctx:CanvasRenderingContext2D) {
    ctx.strokeStyle = this.selected ? 'orange' : 'white';
    ctx.lineWidth = this.hovered ? 3 : 1;
    ctx.beginPath();
    ctx.arc(...this.xy, this.r, 0, 2*Math.PI);
    ctx.stroke();
  }
}