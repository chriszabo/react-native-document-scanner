import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import  HomeScreen  from './src/screens/HomeScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import ResultScreen from './src/screens/ResultScreen';
import { ActivityIndicator, View, Text } from 'react-native';

export type RootStackParamList = {
  Home: undefined;
  Scanner: undefined;
  Result: { 
    imageUri: string;
    detectionPoints?: Array<{x: number; y: number}>;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // App-Initialisierung
    setTimeout(() => {
      setIsReady(true);
    }, 500);
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#e7a649" />
        <Text style={{ marginTop: 20, fontSize: 16, color: '#666' }}>
          Dokumenten-Scanner wird geladen...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#e7a649',
            },
            headerTintColor: 'white',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={HomeScreen}
            options={{ title: 'Dokumenten Scanner' }}
          />
          <Stack.Screen 
            name="Scanner" 
            component={ScannerScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Result" 
            component={ResultScreen}
            options={{ title: 'Gescanntes Dokument' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;