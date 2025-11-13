import { Vec2 } from "./vec2";

export class Point extends Vec2 {
  constructor(x, y, owner) {
    super(x, y);
    this.owner = owner;
  }
}