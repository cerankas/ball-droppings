import { atan, distance, calculateReflectedAngle, intersectTwoLineSegments } from "./math";
import { Vec2 } from "./vec2";

export class Ball {
  constructor(x, y) {
    this.p = new Vec2(x,y);
    this.x = x;
    this.y = y;
    this.r = 3;
    this.rr = 0;
    this.vx = 0;
    this.vy = 0;
    this.t = 0;
  }

  move0(dt, gravity, lines, onHit) {
    const x0 = this.x;
    const y0 = this.y;

    this.rr = Math.max(this.rr - dt * 50, 0);

    this.vy += 1000 * gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    for (const line of lines) {
      const intersection = intersectTwoLineSegments(x0, y0, this.x, this.y, ...line.xyxy);
      
      if (!intersection) continue;
      const [xHit, yHit] = intersection;
      
      const ballDirection = atan(x0, y0, this.x, this.y);
      const lineDirection = atan(...line.xyxy);
      const reflectedDirection = calculateReflectedAngle(ballDirection, lineDirection);
      
      const speed = Math.sqrt(this.vx ** 2 + this.vy ** 2);
      this.vx = speed * Math.sin(reflectedDirection);
      this.vy = speed * Math.cos(reflectedDirection);
      
      const dtAfterHit = Math.sqrt((this.x - xHit) ** 2 + (this.y - yHit) ** 2) / speed;
      this.x = xHit + dtAfterHit * this.vx;
      this.y = yHit + dtAfterHit * this.vy;

      onHit(speed);
      this.rr = 8;
      line.hit();
      break;
    }
  }

  move1(dt, gravity, lines, onHit) {
    this.rr = Math.max(this.rr - dt * 50, 0);

    while (true) {
      const nvx = this.vx;
      const nvy = this.vy + 1000 * gravity * dt;
      const nx = this.x + nvx * dt;
      const ny = this.y + nvy * dt;
      
      let foundHit = null;

      for (const line of lines) {

        const intersection = intersectTwoLineSegments(this.x, this.y, nx, ny, ...line.xyxy);
        
        if (!intersection) continue;

        const hitDistance = distance(this.x, this.y, ...intersection);

        if (hitDistance < 1e-10) continue;

        if (foundHit && foundHit.hitDistance < hitDistance) continue;

        foundHit = {hitDistance, intersection, line};

      }

      if (foundHit) {
        const {hitDistance, intersection, line} = foundHit;
        const [xHit, yHit] = intersection;

        const ballDirection = atan(this.x, this.y, xHit, yHit);
        const lineDirection = atan(...line.xyxy);
        const reflectedDirection = calculateReflectedAngle(ballDirection, lineDirection);
        
        const dtHit = hitDistance / Math.sqrt(nvx ** 2 + nvy ** 2);
        const hitSpeed = Math.sqrt(this.vx ** 2 + (this.vy + 1000 * gravity * dtHit) ** 2);

        this.vx = hitSpeed * Math.sin(reflectedDirection);
        this.vy = hitSpeed * Math.cos(reflectedDirection);
        
        this.x = xHit;
        this.y = yHit;
        
        onHit(hitSpeed);
        this.rr = 8;
        line.hit();

        dt -= dtHit;
      }
      else {
        this.vy = nvy;
        this.x = nx;
        this.y = ny;
        break;
      }
    }
  }


  move2(dt, gravity, lines, onHit) {
    const step = .001;
    this.t += dt;
    while (this.t > 0) {
      this.move0(step, gravity, lines, onHit);
      this.t -= step;
    }
    this.p.x = this.x + this.vx * this.t;
    this.p.y = this.y + this.vy * this.t;
  }

  move3(dt, gravity, lines, onHit) {
    this.rr = Math.max(this.rr - dt * 50, 0);

    while (true) {
      const nvx = this.vx;
      const nvy = this.vy + 1000 * gravity * dt;
      const nx = this.x + nvx * dt;
      const ny = this.y + nvy * dt;
      
      let foundHit = null;

      for (const line of lines) {

        const intersection = intersectTwoLineSegments(this.x, this.y, nx, ny, ...line.xyxy);
        
        if (!intersection) continue;

        const hitDistance = distance(this.x, this.y, ...intersection);

        if (hitDistance < 1e-10) continue;

        if (foundHit && hitDistance > foundHit.hitDistance) continue;

        foundHit = {hitDistance, intersection, line};

      }

      if (foundHit) {
        const {hitDistance, intersection, line} = foundHit;
        const [xHit, yHit] = intersection;

        const ballDirection = atan(this.x, this.y, xHit, yHit);
        const lineDirection = atan(...line.xyxy);
        const reflectedDirection = calculateReflectedAngle(ballDirection, lineDirection);
        
        const dtHit = hitDistance / Math.sqrt(nvx ** 2 + nvy ** 2);
        const hitSpeed = Math.sqrt(this.vx ** 2 + (this.vy + 1000 * gravity * dtHit) ** 2);

        this.vx = hitSpeed * Math.sin(reflectedDirection);
        this.vy = hitSpeed * Math.cos(reflectedDirection);
        
        this.x = xHit;
        this.y = yHit;
        
        onHit(hitSpeed);
        this.rr = 8;
        line.hit();

        dt -= dtHit;
      }
      else {
        this.vy = nvy;
        this.x = nx;
        this.y = ny;
        break;
      }
    }
  }

  move(dt, physics, onHit) {
    const step = .001;
    this.t += dt;
    while (this.t > 0) {
      const {p, v} = project(step, this.p, this.v);
      const {p12, v12} = project(step/2, this.p, this.v);
      const {p2, v2} = project(step/2, p12, v);
      this.move0(step, gravity, lines, onHit);
      this.t -= step;
    }
    this.p.x = this.x + this.vx * this.t;
    this.p.y = this.y + this.vy * this.t;
  }

  draw(ctx) {
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(this.p.x, this.p.y, this.r + this.rr, 0, 2*Math.PI);
    ctx.fill();
  }
}

function updatePoint(dt, p, v, gravity, lines) {
  v.y += 1000 * gravity * dt;
  p.x += v.x * dt;
  p.y += v.y * dt;
}