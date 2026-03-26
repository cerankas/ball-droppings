import { Point } from "./point";

export class Magnet {
  p:Point;
  force:number;
  r:number;

  constructor(data: Partial<ReturnType<Magnet['toJSON']>>) {
    if (!data.xy) throw Error;
    this.p = new Point(...data.xy, this);
    this.force = data.force ?? 1;
    this.r = data.r ?? 5;
  }

  static fromJSON(data: ReturnType<Magnet['toJSON']>) {
    return new Magnet(data);
  }

  toJSON() {
    return {xy: this.xy, force: this.force, r: this.r}
  }

  get xy() { return this.p.xy; }

  draw(ctx:CanvasRenderingContext2D, color = 'white') {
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

  drawSelected(ctx:CanvasRenderingContext2D) {
    this.draw(ctx, 'yellow');
  }
}