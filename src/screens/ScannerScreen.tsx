import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  PhotoFile,
} from "react-native-vision-camera";
import {
  useDocumentScannerProcessor,
  DetectionResult,
} from "../processors/documentScannerProcessor";
import { DocumentOverlay } from "../components/DocumentOverlay";

export default function ScannerScreen({ navigation }: any) {
  const camera = useRef<Camera>(null);
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice("back");

  const [isActive, setIsActive] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectionResult, setDetectionResult] = useState<DetectionResult>({
    points: null,
    frameWidth: 0,
    frameHeight: 0,
  });

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);

  const handleDetectionUpdate = useCallback((result: DetectionResult) => {
    setDetectionResult(result);
  }, []);

  const { frameProcessor } = useDocumentScannerProcessor(handleDetectionUpdate);

  const capturePhoto = async () => {
    if (!camera.current || isProcessing) return;

    try {
      setIsProcessing(true);

      const photo: PhotoFile = await camera.current.takePhoto({
        flash: "off",
        enableShutterSound: false,
      });

      navigation.navigate("Result", {
        imageUri: `file://${photo.path}`,
        detectionPoints: detectionResult.points,
      });
    } catch (error) {
      Alert.alert("Fehler", "Foto konnte nicht aufgenommen werden");
      console.error("Capture error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Auto-capture wenn Dokument stabil erkannt wird TODO: re-enable
  const [steadyDetectionCount, setSteadyDetectionCount] = useState(0);

  // useEffect(() => {
  //   if (detectionResult.points) {
  //     setSteadyDetectionCount(prev => prev + 1);

  //     // Auto-capture nach 15 stabilen Frames
  //     if (steadyDetectionCount > 15 && !isProcessing) {
  //       capturePhoto();
  //       setSteadyDetectionCount(0);
  //     }
  //   } else {
  //     setSteadyDetectionCount(0);
  //   }
  // }, [detectionResult.points]);

  // // Camera lifecycle management
  // useFocusEffect(
  //   useCallback(() => {
  //     setIsActive(true);
  //     return () => {
  //       setIsActive(false);
  //     };
  //   }, [])
  // );

  // Permissions UI
  if (!hasPermission) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionTitle}>Kamera-Berechtigung benötigt</Text>
        <Text style={styles.permissionText}>
          Diese App benötigt Zugriff auf Ihre Kamera, um Dokumente scannen zu
          können.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>Berechtigung erteilen</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.errorText}>Keine Kamera gefunden</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        photo={true}
        frameProcessor={frameProcessor}
        resizeMode="cover"
        outputOrientation="device"
      />

      <DocumentOverlay
        points={detectionResult.points}
        frameWidth={detectionResult.frameWidth}
        frameHeight={detectionResult.frameHeight}
      />

      <View style={styles.instructionsContainer}>
        <Text style={styles.instructionsText}>
          {detectionResult.points
            ? "Dokument erkannt ✓ Halten Sie es ruhig"
            : "Platzieren Sie ein Dokument im Rahmen"}
        </Text>
        {detectionResult.points && (
          <Text style={styles.autoCaptureText}>
            Auto-capture in {Math.max(0, 15 - steadyDetectionCount)} Frames
          </Text>
        )}
      </View>

      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Zurück</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.captureButton,
            (!detectionResult.points || isProcessing) &&
              styles.captureButtonDisabled,
          ]}
          onPress={capturePhoto}
          disabled={!detectionResult.points || isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <View style={styles.captureButtonInner} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  permissionText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
    color: "#666",
    lineHeight: 22,
  },
  permissionButton: {
    backgroundColor: "#e7a649",
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },
  permissionButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  errorText: {
    fontSize: 18,
    color: "#333",
  },
  instructionsContainer: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 20,
  },
  instructionsText: {
    color: "white",
    fontSize: 16,
    textAlign: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    overflow: "hidden",
  },
  autoCaptureText: {
    color: "#e7a649",
    fontSize: 14,
    marginTop: 5,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 5,
  },
  controlsContainer: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    borderRadius: 8,
  },
  backButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.8)",
  },
  captureButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#e7a649",
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
});
