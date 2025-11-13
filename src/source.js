import { Point } from "./point";

export class Source {
  constructor(x, y, frequency = 1, r = 5) {
    this.p = new Point(x, y, this);
    this.frequency = frequency,
    this.r = r;
    this.t = 0;
  }

  static fromJSON(parsed) {
    return new Source(...parsed.xy, parsed.frequency, parsed.r);
  }

  toJSON() {
    return {xy: this.xy, frequency: this.frequency, r: this.r}
  }

  get xy() { return this.p.xy; }

  update(dt, period, spawn) {
    this.t -= dt;
    while (this.t > 2 * period) this.t -= period;
    if (this.t <= 0) {
      this.t += period;
      spawn(...this.xy, 0);
    }
  }

  draw(ctx) {
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(...this.xy, this.r, 0, 2*Math.PI);
    ctx.stroke();
  }
}