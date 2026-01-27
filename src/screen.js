import { Vec2 } from "./vec2";

export class Screen {
  constructor() {
    this.handleWindowResize();
    this.resizeToHome();
  }

  handleWindowResize() {
    this.canvas = document.getElementById('canvas');
    this.canvas.width = document.body.clientWidth;
    this.canvas.height = document.body.clientHeight;
    this.ctx = this.canvas.getContext('2d');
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

  resizeToBox(minx, miny, maxx, maxy) {
    minx = Math.min(minx, -500 * this.aspect);
    maxx = Math.max(maxx,  500 * this.aspect);
    miny = Math.min(miny, 0);
    maxy = Math.max(maxy, 1000);
    console.log(minx, miny, maxx, maxy)
    this.dataX0 = (minx + maxx) / 2;
    this.dataY0 = (miny + maxy) / 2;
    this.dataHeight = Math.max(maxy - miny, (maxx - minx) / this.aspect);
    this.updateTransform();
  }

  smartResize(minx, miny, maxx, maxy) {
    const t0 = JSON.stringify(this.ctx.getTransform());
    this.resizeToBox(minx, miny, maxx, maxy);
    if (t0 != JSON.stringify(this.ctx.getTransform())) return;
    this.resizeToHome();
  }

  updateTransform() {
    this.scale = this.height / this.dataHeight;
    this.ctx.resetTransform();
    this.ctx.translate(this.width / 2, this.height / 2)
    this.ctx.scale(this.scale, -this.scale);
    this.ctx.translate(-this.dataX0, -this.dataY0);
  }

  getBoundingBox() {
    const half = this.dataHeight / 2;
    const minx = this.dataX0 - half * this.aspect;
    const maxx = this.dataX0 + half * this.aspect;
    const miny = this.dataY0 - half;
    const maxy = this.dataY0 + half;
    return [minx, miny, maxx, maxy];
  }

  fromData(x, y) {
    const t = this.ctx.getTransform();
    return new Vec2(t.a * x + t.e, t.d * y + t.f);
  }

  toData(x, y) {
    const t = this.ctx.getTransform();
    return new Vec2((x - t.e) / t.a, (y - t.f) / t.d);
  }

  get width() { return this.canvas.width; }
  get height() { return this.canvas.height; }
  get aspect() { return this.width / this.height; }
  
  clear() { 
    this.ctx.save();
    this.ctx.resetTransform();
    this.ctx.clearRect(0,0,this.width,this.height); 
    this.ctx.restore();
  }
}