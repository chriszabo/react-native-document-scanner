export interface DocumentQuadrilateral {
  points: Point[];
  confidence: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectionResult {
  quadrilaterals: DocumentQuadrilateral[];
  frameWidth: number;
  frameHeight: number;
}

export interface SteadyDetectionState {
  previousQuadrilaterals: DocumentQuadrilateral[];
  isSteady: boolean;
  steadyCount: number;
}
