import { calculateReflectedAngle, distance, distanceToLineSegment } from "./math";
import { Vec2 } from "./vec2";
import { intersectTwoLineSegments } from "./math";

export class Physics {
  constructor(gravity = 1, airDrag = 1, lines = [], magnets = []) {
    this.gravity = gravity;
    this.airDrag = airDrag;
    this.lines = lines;
    this.magnets = magnets;
  }

  movePoint(dt, p, v, onHit) {
    const a = this.accelerationAtPoint(p);
    
    v.x += a.x * dt;
    v.y += a.y * dt;

    // const airDragValue = Math.hypot(v.x, v.y) * this.airDrag / 1000 * dt;
    
    // v.x *= 1 - airDragValue;
    // v.y *= 1 - airDragValue;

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

  accelerationAtPoint(p) {
    const a = new Vec2(0, 1000 * this.gravity);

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

  filterCollidableLines(p, range) {
    return this.lines.filter(line => distanceToLineSegment(...p.xy, ...line.xyxy) < range);
  }

  collisionWithLines(p1, p2, lines) {
    let hit = null;

    for (const hitLine of lines) {

      const hitPoint = intersectTwoLineSegments(...p1.xy, ...p2.xy, ...hitLine.xyxy);
      
      if (!hitPoint) continue;

      const distanceToHit = distance(...p1.xy, ...hitPoint);

      if (distanceToHit < 1e-10) continue;

      if (hit && distanceToHit > hit.hitDistance) continue;

      hit = {distanceToHit, hitPoint, hitLine};
    }

    return hit;
  }
}