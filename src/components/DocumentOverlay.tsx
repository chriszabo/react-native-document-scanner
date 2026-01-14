import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Svg, { Polygon, Circle } from "react-native-svg";
import { DetectionPoint } from "../processors/documentScannerProcessor";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface DocumentOverlayProps {
  points: DetectionPoint[] | null;
  frameWidth: number;
  frameHeight: number;
}

export const DocumentOverlay: React.FC<DocumentOverlayProps> = ({
  points,
  frameWidth,
  frameHeight,
}) => {
  if (!points) {
    return null;
  }

  const isPortrait = SCREEN_HEIGHT > SCREEN_WIDTH;
  const realFrameWidth = isPortrait
    ? Math.min(frameWidth, frameHeight)
    : Math.max(frameWidth, frameHeight);
  const realFrameHeight = isPortrait
    ? Math.max(frameWidth, frameHeight)
    : Math.min(frameWidth, frameHeight);

  const scaleX = SCREEN_WIDTH / realFrameWidth;
  const scaleY = SCREEN_HEIGHT / realFrameHeight;

  const scale = Math.max(scaleX, scaleY);

  const offsetX = (SCREEN_WIDTH - realFrameWidth * scale) / 2;
  const offsetY = (SCREEN_HEIGHT - realFrameHeight * scale) / 2;

  //TODO: Points kommen nicht vernünftig als Array an, trotz explizitem Typing. Vermutlich in der Bridge zwischen Worklet-Thread und Hauptthread wegserialisiert.
  let scaledPoints: DetectionPoint[] = [];
  if (isPortrait) {
    scaledPoints = [
      {
        x: (frameHeight - points[0].y) * scale + offsetX,
        y: points[0].x * scale + offsetY,
      },
      {
        x: (frameHeight - points[1].y) * scale + offsetX,
        y: points[1].x * scale + offsetY,
      },
      {
        x: (frameHeight - points[2].y) * scale + offsetX,
        y: points[2].x * scale + offsetY,
      },
      {
        x: (frameHeight - points[3].y) * scale + offsetX,
        y: points[3].x * scale + offsetY,
      },
    ];
  } else {
    scaledPoints = [
      { x: points[0].x * scale + offsetX, y: points[0].y * scale + offsetY },
      { x: points[1].x * scale + offsetX, y: points[1].y * scale + offsetY },
      { x: points[2].x * scale + offsetX, y: points[2].y * scale + offsetY },
      { x: points[3].x * scale + offsetX, y: points[3].y * scale + offsetY },
    ];
  }

  // Polygon-Punkte als String für SVG
  const polygonPoints = scaledPoints
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg
        style={StyleSheet.absoluteFill}
        viewBox={`0 0 ${SCREEN_WIDTH} ${SCREEN_HEIGHT}`}
      >
        {/* Polygon für das erkannte Dokument */}
        <Polygon
          points={polygonPoints}
          fill="rgba(231, 166, 73, 0.4)"
          stroke="#e7a649"
          strokeWidth="4"
          strokeDasharray="10, 5"
        />

        {/* Kreise für die Eckpunkte */}
        {scaledPoints.map((point, index) => (
          <Circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="8"
            fill="#e7a649"
            stroke="white"
            strokeWidth="2"
          />
        ))}
      </Svg>
    </View>
  );
};
