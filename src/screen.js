export class Screen {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.canvas.width = document.body.clientWidth;
    this.canvas.height = document.body.clientHeight;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.font = '10px arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    this.bgcanvas = document.getElementById('bgcanvas');
    this.bgcanvas.width = this.width;
    this.bgcanvas.height = this.height;
    this.bgctx = this.bgcanvas.getContext('2d');
  }

  get width() { return this.canvas.width; }
  get height() { return this.canvas.height; }
  
  clear() { this.ctx.clearRect(0,0,this.width,this.height); }
  clearbg() { this.bgctx.clearRect(0,0,this.width,this.height); }
}