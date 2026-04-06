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
    ctx.save();
    ctx.translate(...this.xy);
    
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    
    ctx.beginPath();
    ctx.arc(0, 0, this.r, 0, 2*Math.PI);
    ctx.stroke();
    
    ctx.beginPath();
    
    const d = this.r / 2;
    ctx.moveTo(-d, 0);
    ctx.lineTo(d, 0); // minus
    
    if (this.force >= 0) {
      ctx.moveTo(0, -d);
      ctx.lineTo(0, d); // plus
    }
    
    ctx.stroke();
    ctx.restore();
  }

  drawSelected(ctx:CanvasRenderingContext2D) {
    this.draw(ctx, 'yellow');
  }
}