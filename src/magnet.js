import { Point } from "./point";

export class Magnet {
  constructor(x, y, force = 1, r = 5) {
    this.p = new Point(x, y, this);
    this.force = force;
    this.r = r;
  }

  static fromJSON(parsed) {
    return new Magnet(...parsed.xy, parsed.force, parsed.r);
  }

  toJSON() {
    return {xy: this.xy, force: this.force, r: this.r}
  }

  get xy() { return this.p.xy; }

  draw(ctx, color = 'white') {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(...this.xy, this.r, 0, 2*Math.PI);
    ctx.stroke();
    
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.fillText(this.force >= 0 ? '+' : '-', ...this.xy);
    ctx.fill();
  }

  drawSelected(ctx) {
    this.draw(ctx, 'yellow');
  }
}