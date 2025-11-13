export class Vec2 {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  get xy() { return [this.x, this.y]; }
}