import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { initDb } from './src/db/database';

import HomeScreen from './src/screens/HomeScreen';
import AlbumDetailScreen from './src/screens/AlbumDetailScreen';
import AboutScreen from './src/screens/AboutScreen';

const Stack = createNativeStackNavigator();

const ORANGE = '#FF4D00';
const BLACK = '#0A0A0A';
const WHITE = '#F5F0E8';

export default function App() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    initDb().then(() => setDbReady(true)).catch(console.error);
  }, []);

  if (!dbReady) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>VAULT</Text>
        <Text style={styles.loadingSub}>LOADING...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: '#0A0A0A' },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="AlbumDetail" component={AlbumDetailScreen} />
        <Stack.Screen name="About" component={AboutScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Add About button to Home via navigation header - we handle it in HomeScreen instead
// This keeps nav clean

const styles = StyleSheet.create({
  loading: {
    flex: 1, backgroundColor: BLACK,
    alignItems: 'center', justifyContent: 'center',
  },
  loadingText: {
    color: WHITE, fontSize: 64, fontWeight: '900',
    letterSpacing: -2,
  },
  loadingSub: {
    color: ORANGE, fontSize: 11, fontWeight: '700',
    letterSpacing: 6, marginTop: 8,
  },
});
