export const inOrder = (a:number, b:number, c:number) => (a <= b && b <= c) || (a >= b && b >= c);


export function atan(x1:number, y1:number, x2:number, y2:number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  
  const a = Math.atan2(dx, dy);
  return a;
}


export const distance = (x1:number, y1:number, x2:number, y2:number) => Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);


export const calculateReflectedAngle = (incidenceAngle:number, reflectingSurfaceAngle:number) => 2 * reflectingSurfaceAngle - incidenceAngle;


export function intersectTwoLineSegments(x1:number, y1:number, x2:number, y2:number, x3:number, y3:number, x4:number, y4:number): [number,number]|null {
  const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);

  if (!denom) return null;

  const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
  const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;

  if (ua < 0 || ua > 1 || ub < 0 || ub > 1) return null;

  const xi = x1 + ua * (x2 - x1);
  const yi = y1 + ua * (y2 - y1);

  return [xi, yi];
}


export function lineSegmentIntersectsCircle(x1:number, y1:number, x2:number, y2:number, xc:number, yc:number, r:number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dr2 = dx**2 + dy**2;
  const D = (x1-xc) * (y2-yc) - (x2-xc) * (y1-yc);
  const delta = (r**2 * dr2) - D**2;

  if (delta < 0) return false;

  const deltaRoot = delta**.5;

  const xi1 = xc + ( D * dy + dx * deltaRoot) / dr2;
  const xi2 = xc + ( D * dy - dx * deltaRoot) / dr2;
  const yi1 = yc + (-D * dx + dy * deltaRoot) / dr2;
  const yi2 = yc + (-D * dx - dy * deltaRoot) / dr2;

  if (inOrder(x1, xi1, x2) && inOrder(y1, yi1, y2)) return true;
  if (inOrder(x1, xi2, x2) && inOrder(y1, yi2, y2)) return true;

  return false;
}


export function distanceToLineSegment(x:number, y:number, x1:number, y1:number, x2:number, y2:number) {
  const dx = x2 - x1;
  const dy = y2 - y1;

  if (dx === 0 && dy === 0) {
    return Math.hypot(x - x1, y - y1);
  }

  const t = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy);

  const clampedT = Math.max(0, Math.min(1, t));

  const nearestX = x1 + clampedT * dx;
  const nearestY = y1 + clampedT * dy;

  return Math.hypot(x - nearestX, y - nearestY);
}


export function snapToGrid(value:number, step:number) {
  return Math.round(value / step) * step;
}


export function inBoundingBox(x:number, y:number, minx:number, miny:number, maxx:number, maxy:number, margin=0) {
  return (
    x >= minx - margin && 
    x <= maxx + margin && 
    y >= miny - margin && 
    y <= maxy + margin
  );
}



const coarseSeries = [1, 2, 5, 10];
const fineSeries = [1, 1.1, 1.2, 1.3, 1.5, 1.7, 2, 2.2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7, 8, 9, 10];

function up(value: number, series: number[]) {
  value *= 1.00001;
  let multiplier = 1;
  let index = 0;
  while (multiplier > value) multiplier /= 10;
  while (multiplier * 10 <= value) multiplier *= 10;
  while (multiplier * series[index] <= value) index++;
  return parseFloat((multiplier * series[index]).toFixed(5)); 
}

function down(value: number, series: number[]) {
  value *= .99999;
  let multiplier = 1;
  let index = series.length - 1;
  while (multiplier >= value) multiplier /= 10;
  while (multiplier * 10 < value) multiplier *= 10;
  while (multiplier * series[index] >= value) index--;
  return parseFloat((multiplier * series[index]).toFixed(5));
}

export function nextInSeries(value: number, delta: number, fine = false) {
  if (value == 0) return delta;

  return (delta > 0) ? 
    (fine ? up(value, fineSeries) : up(value, coarseSeries)) : 
    (fine ? down(value, fineSeries) : down(value, coarseSeries));
}