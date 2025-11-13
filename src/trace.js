export class Trace {
  constructor(draw = false, color = '#444444ff', width = 1) {
    this.draw = draw;
    this.color = color;
    this.width = width;
  }

  fromJSON(parsed) {
    if (!parsed) return;
    this.draw = parsed.draw;
    this.color = parsed.color;
    this.width = parsed.width;
  }

  toJSON() {
    return {draw: this.draw, color: this.color, width: this.width};
  }
}