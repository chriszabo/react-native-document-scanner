import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";

export default function HomeScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>React-Native-Document-Scanner</Text>
          <Text style={styles.subtitle}>
            Scannen Sie Ihre Dokumente, Rechnungen und Bekennerschreiben in
            Echtzeit
          </Text>
        </View>

        <View style={styles.featureList}>
          <Text style={styles.feature}>✓ react-native-vision-camera</Text>
          <Text style={styles.feature}>✓ react-native-fast-opencv</Text>
        </View>

        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => navigation.navigate("Scanner")}
        >
          <Text style={styles.scanButtonText}>Scan!</Text>
        </TouchableOpacity>

        <Text style={styles.hint}>
          Dokument vor die Kamera und ruhig halten für automatische Aufnahme
          (Feature abgeschaltet zum Debugging)
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
  },
  featureList: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    marginBottom: 48,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  feature: {
    fontSize: 16,
    color: "#333",
    marginBottom: 12,
    paddingLeft: 8,
  },
  scanButton: {
    backgroundColor: "#e7a649",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 24,
  },
  scanButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  hint: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    fontStyle: "italic",
  },
});
