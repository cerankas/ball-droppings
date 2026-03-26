export class Vec2 {
  constructor(
    public x: number, 
    public y: number
  ) {}

  get xy(): [number, number] { 
    return [this.x, this.y]; 
  }
}