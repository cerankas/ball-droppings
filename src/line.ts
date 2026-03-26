import { Point } from "./point";


export class Line {
  points: [Point, Point];
  isHit = false;

  constructor(x1:number, y1:number, x2:number, y2:number) {
    this.points = [new Point(x1, y1, this), new Point(x2, y2, this)];
  }
  
  static fromJSON(data: ReturnType<Line['toJSON']>) {
    return new Line(...data.xyxy);
  }

  toJSON() {
    return {xyxy: this.xyxy};
  }

  get p1() { return this.points[0]; }
  get p2() { return this.points[1]; }
  
  get xyxy(): [number, number, number, number] { 
    return [...this.p1.xy, ...this.p2.xy]; 
  }
 
  hit() { this.isHit = true; }

  draw(ctx:CanvasRenderingContext2D, color = 'white') {
    ctx.strokeStyle = color;
    ctx.lineWidth = this.isHit ? 3 : 1;
    ctx.beginPath();
    ctx.moveTo(...this.p1.xy);
    ctx.lineTo(...this.p2.xy);
    ctx.stroke();
    this.isHit = false;
  }

  drawSelected(ctx:CanvasRenderingContext2D) {
    this.draw(ctx, 'yellow');
  }
}