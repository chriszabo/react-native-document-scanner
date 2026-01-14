import { useResizePlugin } from "vision-camera-resize-plugin";
import { useFrameProcessor, runAtTargetFps } from "react-native-vision-camera";
import { Worklets, useSharedValue } from "react-native-worklets-core";
import {
  ColorConversionCodes,
  ContourApproximationModes,
  MorphShapes,
  MorphTypes,
  ObjectType,
  OpenCV,
  RetrievalModes,
  PointVector,
} from "react-native-fast-opencv";

export type DetectionPoint = { x: number; y: number };

export interface DetectionResult {
  points: DetectionPoint[] | null;
  frameWidth: number;
  frameHeight: number;
}

export function useDocumentScannerProcessor(
  onDetectionUpdate: (result: DetectionResult) => void
) {
  const { resize } = useResizePlugin();

  // Shared Value für die Erkennungsergebnisse
  const detectionResult = useSharedValue<DetectionResult>({
    points: null,
    frameWidth: 0,
    frameHeight: 0,
  });

  const updateDetectionJS = Worklets.createRunOnJS(onDetectionUpdate);

  const frameProcessor = useFrameProcessor(
    (frame) => {
      "worklet";

      try {
        runAtTargetFps(5, () => {
          // Skalierungsfaktor für die Verarbeitung berechnen
          const ratio = 500 / frame.width;
          const processingHeight = Math.floor(frame.height * ratio);
          const processingWidth = 500;

          // Frame für die Verarbeitung skalieren
          const resized = resize(frame, {
            dataType: "uint8",
            pixelFormat: "bgr",
            scale: {
              width: processingWidth,
              height: processingHeight,
            },
          });

          // Konvertiere Frame-Buffer zu OpenCV Mat
          const source = OpenCV.frameBufferToMat(
            processingHeight,
            processingWidth,
            3,
            resized
          );

          // 1. Konvertiere zu Graustufen
          OpenCV.invoke(
            "cvtColor",
            source,
            source,
            ColorConversionCodes.COLOR_BGR2GRAY
          );

          // 2. Morphologische Operationen für Rauschreduktion
          const kernel = OpenCV.createObject(ObjectType.Size, 4, 4);
          const blurKernel = OpenCV.createObject(ObjectType.Size, 7, 7);
          const structuringElement = OpenCV.invoke(
            "getStructuringElement",
            MorphShapes.MORPH_ELLIPSE,
            kernel
          );

          // Opening-Operation (Erosion gefolgt von Dilatation)
          OpenCV.invoke(
            "morphologyEx",
            source,
            source,
            MorphTypes.MORPH_OPEN,
            structuringElement
          );

          // Closing-Operation (Dilatation gefolgt von Erosion)
          OpenCV.invoke(
            "morphologyEx",
            source,
            source,
            MorphTypes.MORPH_CLOSE,
            structuringElement
          );

          // 3. Gaußschen Blur anwenden
          OpenCV.invoke("GaussianBlur", source, source, blurKernel, 0);

          // 4. Canny Edge Detection
          OpenCV.invoke("Canny", source, source, 75, 100);

          // 5. Konturen finden
          const contours = OpenCV.createObject(ObjectType.PointVectorOfVectors);
          OpenCV.invoke(
            "findContours",
            source,
            contours,
            RetrievalModes.RETR_LIST,
            ContourApproximationModes.CHAIN_APPROX_SIMPLE
          );

          const contoursMats = OpenCV.toJSValue(contours);
          console.log("Konturen gefunden:", contoursMats.array.length);

          // 6. Größtes Polygon finden
          let greatestPolygon: PointVector | undefined;
          let greatestArea = 0;
          const MIN_AREA_THRESHOLD = 2000;

          for (let index = 0; index < contoursMats.array.length; index++) {
            const contour = OpenCV.copyObjectFromVector(contours, index);
            const { value: area } = OpenCV.invoke(
              "contourArea",
              contour,
              false
            );

            if (area > MIN_AREA_THRESHOLD && area > greatestArea) {
              const peri = OpenCV.invoke("arcLength", contour, true);
              const approx = OpenCV.createObject(ObjectType.PointVector);

              // Polygon approximieren
              OpenCV.invoke(
                "approxPolyDP",
                contour,
                approx,
                0.1 * peri.value,
                true
              );

              greatestPolygon = approx;
              greatestArea = area;
            }
          }

          // 7. Punkte für die Anzeige vorbereiten
          let detectionPoints: DetectionPoint[] | null = null;

          if (greatestPolygon) {
            const points: DetectionPoint[] =
              OpenCV.toJSValue(greatestPolygon).array;

            if (points.length === 4) {
              detectionPoints = points.map((point) => {
                // Zurück auf Sensor-Größe
                const sensorX = point.x / ratio;
                const sensorY = point.y / ratio;
                return { x: sensorX, y: sensorY };
              });
            }
          }

          // 8. Ergebnis speichern und an React-Komponente übermitteln
          detectionResult.value = {
            points: detectionPoints,
            frameWidth: frame.width,
            frameHeight: frame.height,
          };
          console.log("detectionResult:", detectionResult.value);

          // TODO: Overlay lieber mit Shared Value direkt updaten

          updateDetectionJS(detectionResult.value);
        });
      } catch (error) {
        console.error("Frame processor error:", error);
      } finally {
        OpenCV.clearBuffers();
      }
    },
    [updateDetectionJS, resize]
  );

  return { frameProcessor, detectionResult };
}
