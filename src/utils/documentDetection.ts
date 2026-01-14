import { Point, DocumentQuadrilateral } from "../types/document";

export function calculateQuadrilateralIoU(
  quad1: Point[],
  quad2: Point[]
): number {
  if (quad1.length !== 4 || quad2.length !== 4) return 0;

  const rect1 = getBoundingRect(quad1);
  const rect2 = getBoundingRect(quad2);

  // Calculate intersection area
  const xOverlap = Math.max(
    0,
    Math.min(rect1.x + rect1.width, rect2.x + rect2.width) -
      Math.max(rect1.x, rect2.x)
  );
  const yOverlap = Math.max(
    0,
    Math.min(rect1.y + rect1.height, rect2.y + rect2.height) -
      Math.max(rect1.y, rect2.y)
  );
  const intersectionArea = xOverlap * yOverlap;

  const area1 = rect1.width * rect1.height;
  const area2 = rect2.width * rect2.height;
  const unionArea = area1 + area2 - intersectionArea;

  return unionArea > 0 ? intersectionArea / unionArea : 0;
}

export function isDetectionSteady(
  quadrilaterals: DocumentQuadrilateral[],
  previousQuadrilaterals: DocumentQuadrilateral[],
  threshold: number = 0.9
): boolean {
  if (quadrilaterals.length === 0 || previousQuadrilaterals.length < 2) {
    return false;
  }

  const currentQuad = quadrilaterals[0];

  // Check IoU with previous two detections
  const iou1 = calculateQuadrilateralIoU(
    currentQuad.points,
    previousQuadrilaterals[previousQuadrilaterals.length - 1].points
  );

  const iou2 = calculateQuadrilateralIoU(
    currentQuad.points,
    previousQuadrilaterals[previousQuadrilaterals.length - 2].points
  );

  return iou1 > threshold && iou2 > threshold;
}

export function quadrilateralToSvgString(points: Point[]): string {
  return points.map((point) => `${point.x},${point.y}`).join(" ");
}

function getBoundingRect(points: Point[]): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}
