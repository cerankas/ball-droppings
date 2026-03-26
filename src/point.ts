import { Vec2 } from "./vec2";

export class Point extends Vec2 {
  constructor(x:number, y:number, public owner:any) {
    super(x, y);
  }
}