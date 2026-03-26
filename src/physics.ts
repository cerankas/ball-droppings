import { calculateReflectedAngle, distance, distanceToLineSegment } from "./math";
import { Vec2 } from "./vec2";
import { intersectTwoLineSegments } from "./math";
import { Line } from "./line";
import { Magnet } from "./magnet";

export class Physics {
  constructor(
    public gravity = 1, 
    public lines: Line[] = [], 
    public magnets: Magnet[] = []
  ) {}

  movePoint(dt: number, p: Vec2, v: Vec2, onHit: (speed: number, line: Line) => void) {
    const a = this.accelerationAtPoint(p);
    
    v.x += a.x * dt;
    v.y += a.y * dt;

    const speed = Math.hypot(v.x, v.y);

    const collidableLines = this.filterCollidableLines(p, speed * dt);

    while (true) {
      const p0 = new Vec2(p.x, p.y);
      
      p.x += v.x * dt;
      p.y += v.y * dt;

      const hit = this.collisionWithLines(p0, p, collidableLines);

      if (!hit) return;

      const { distanceToHit, hitPoint, hitLine } = hit;

      [p.x, p.y] = hitPoint;

      const timeOfHit = distanceToHit / speed;

      const velocityDirection = Math.atan2(v.x, v.y);
      const lineDirection = Math.atan2(hitLine.p2.x - hitLine.p1.x, hitLine.p2.y - hitLine.p1.y);
      const reflectedDirection = calculateReflectedAngle(velocityDirection, lineDirection);

      v.x = speed * Math.sin(reflectedDirection);
      v.y = speed * Math.cos(reflectedDirection);

      dt -= timeOfHit;
      onHit(speed, hitLine);
    }
  }

  accelerationAtPoint(p: Vec2) {
    const a = new Vec2(0, -1000 * this.gravity);

    for (const magnet of this.magnets) {
      const dx = magnet.p.x - p.x;
      const dy = magnet.p.y - p.y;
      const d = 1 + dx ** 2 + dy ** 2;
      const magnitude = magnet.force / d;
      a.x += dx * magnitude;
      a.y += dy * magnitude;
    }

    return a;
  }

  filterCollidableLines(p: Vec2, range: number) {
    return this.lines.filter(line => distanceToLineSegment(...p.xy, ...line.xyxy) < range);
  }

  collisionWithLines(p1: Vec2, p2: Vec2, lines: Line[]) {
    let hit = null;

    for (const hitLine of lines) {

      const hitPoint = intersectTwoLineSegments(...p1.xy, ...p2.xy, ...hitLine.xyxy);
      
      if (!hitPoint) continue;

      const distanceToHit = distance(...p1.xy, ...hitPoint);

      if (distanceToHit < 1e-10) continue;

      if (hit && distanceToHit > hit.distanceToHit) continue;

      hit = {distanceToHit, hitPoint, hitLine};
    }

    return hit;
  }
}