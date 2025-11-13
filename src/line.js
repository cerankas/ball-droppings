import { Point } from "./point";


export class Line {
  constructor(x1, y1, x2, y2) {
    this.points = [new Point(x1, y1, this), new Point(x2, y2, this)];
  }
  
  static fromJSON(parsed) {
    return new Line(...parsed.xyxy);
  }

  toJSON() {
    return {xyxy: this.xyxy};
  }

  get p1() { return this.points[0]; }
  get p2() { return this.points[1]; }
  
  get xyxy() { return [...this.p1.xy, ...this.p2.xy]; }
 
  hit() { this.isHit = true; }

  draw(ctx, color = 'white') {
    ctx.strokeStyle = color;
    ctx.lineWidth = this.isHit ? 3 : 1;
    ctx.beginPath();
    ctx.moveTo(...this.p1.xy);
    ctx.lineTo(...this.p2.xy);
    ctx.stroke();
    this.isHit = false;
  }

  drawSelected(ctx) {
    this.draw(ctx, 'yellow');
  }
}