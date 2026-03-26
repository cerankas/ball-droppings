import { Vec2 } from "./vec2";

export class Screen {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D|null = null;
  dataX0 = 0;
  dataY0 = 0;
  dataHeight = 1000;
  scale = 1;

  constructor(canvas = document.getElementById('canvas') as HTMLCanvasElement) {
    this.canvas = canvas;
    this.handleWindowResize();
    this.resizeToHome();
  }

  handleWindowResize() {
    if (!this.canvas.parentElement) throw Error;
    this.canvas.width = this.canvas.parentElement.clientWidth;
    this.canvas.height = this.canvas.parentElement.clientHeight;
    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) throw Error;
    this.ctx.font = '10px arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.updateTransform();
  }

  resizeToHome() {
    this.dataX0 = 0;
    this.dataY0 = 500;
    this.dataHeight = 1000;
    this.updateTransform();
  }

  resizeToBox(minx: number, miny: number, maxx: number, maxy: number) {
    minx = Math.min(minx, -500 * this.aspect);
    maxx = Math.max(maxx,  500 * this.aspect);
    miny = Math.min(miny, 0);
    maxy = Math.max(maxy, 1000);
    this.dataX0 = (minx + maxx) / 2;
    this.dataY0 = (miny + maxy) / 2;
    this.dataHeight = Math.max(maxy - miny, (maxx - minx) / this.aspect);
    this.updateTransform();
  }

  smartResize(minx: number, miny: number, maxx: number, maxy: number) {
    if (!this.ctx) throw Error;
    const t0 = JSON.stringify(this.ctx.getTransform());
    this.resizeToBox(minx, miny, maxx, maxy);
    if (t0 != JSON.stringify(this.ctx.getTransform())) return;
    this.resizeToHome();
  }

  updateTransform() {
    if (!this.ctx) throw Error;
    this.scale = this.height / this.dataHeight;
    this.ctx.resetTransform();
    this.ctx.translate(this.width / 2, this.height / 2)
    this.ctx.scale(this.scale, -this.scale);
    this.ctx.translate(-this.dataX0, -this.dataY0);
  }

  getBoundingBox(): [number, number, number, number] {
    const half = this.dataHeight / 2;
    const minx = this.dataX0 - half * this.aspect;
    const maxx = this.dataX0 + half * this.aspect;
    const miny = this.dataY0 - half;
    const maxy = this.dataY0 + half;
    return [minx, miny, maxx, maxy];
  }

  fromData(x: number, y: number) {
    if (!this.ctx) throw Error;
    const t = this.ctx.getTransform();
    return new Vec2(t.a * x + t.e, t.d * y + t.f);
  }

  toData(x: number, y: number) {
    if (!this.ctx) throw Error;
    const t = this.ctx.getTransform();
    return new Vec2((x - t.e) / t.a, (y - t.f) / t.d);
  }

  get width() { return this.canvas.width; }
  get height() { return this.canvas.height; }
  get aspect() { return this.width / this.height; }
  
  clear() { 
    if (!this.ctx) throw Error;
    this.ctx.save();
    this.ctx.resetTransform();
    this.ctx.clearRect(0,0,this.width,this.height); 
    this.ctx.restore();
  }
}