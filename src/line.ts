import { Point } from "./point";


export class Line {
  points: [Point, Point];
  isHit = false;
  hovered = false;
  selected = false;

  constructor(data: ReturnType<Line['toJSON']>) {
    const [x1, y1, x2, y2] = data.xyxy;
    this.points = [new Point(x1, y1, this), new Point(x2, y2, this)];
  }
  
  static fromJSON(data: ReturnType<Line['toJSON']>) {
    return new Line(data);
  }

  toJSON() {
    return {xyxy: this.xyxy};
  }

  clone() {
    return new Line(this.toJSON());
  }

  get p1() { return this.points[0]; }
  get p2() { return this.points[1]; }
  
  get xyxy(): [number, number, number, number] { 
    return [...this.p1.xy, ...this.p2.xy]; 
  }
 
  hit() { this.isHit = true; }

  draw(ctx:CanvasRenderingContext2D) {
    ctx.strokeStyle = this.selected ? 'orange' : 'white';
    ctx.lineWidth = (this.hovered ? 3 : 1) + (this.isHit ? 2 : 0);
    ctx.beginPath();
    ctx.moveTo(...this.p1.xy);
    ctx.lineTo(...this.p2.xy);
    ctx.stroke();
    this.isHit = false;
  }
}