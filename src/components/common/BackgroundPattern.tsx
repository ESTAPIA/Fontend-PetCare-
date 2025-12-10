import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, G, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { useTheme } from '../../contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

interface PawPrintProps {
  x: number;
  y: number;
  rotation: number;
  scale: number;
  fillColor: string;
}

const PawPrint: React.FC<PawPrintProps> = ({ x, y, rotation, scale, fillColor }) => {
  return (
    <G transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Pad principal */}
      <Path
        d="M 10 15 C 10 12 12 10 15 10 C 18 10 20 12 20 15 C 20 18 18 20 15 20 C 12 20 10 18 10 15 Z"
        fill={fillColor}
        opacity={0.2}
      />
      {/* Dedos */}
      <Path
        d="M 8 8 C 8 6 9 5 10 5 C 11 5 12 6 12 8 C 12 10 11 11 10 11 C 9 11 8 10 8 8 Z"
        fill={fillColor}
        opacity={0.2}
      />
      <Path
        d="M 13 4 C 13 2 14 1 15 1 C 16 1 17 2 17 4 C 17 6 16 7 15 7 C 14 7 13 6 13 4 Z"
        fill={fillColor}
        opacity={0.2}
      />
      <Path
        d="M 18 8 C 18 6 19 5 20 5 C 21 5 22 6 22 8 C 22 10 21 11 20 11 C 19 11 18 10 18 8 Z"
        fill={fillColor}
        opacity={0.2}
      />
      <Path
        d="M 22 13 C 22 11 23 10 24 10 C 25 10 26 11 26 13 C 26 15 25 16 24 16 C 23 16 22 15 22 13 Z"
        fill={fillColor}
        opacity={0.2}
      />
    </G>
  );
};

export const BackgroundPattern: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { colors, activeTheme } = useTheme(); // ✅ Usar activeTheme en lugar de theme

  // Generar posiciones aleatorias pero consistentes para las huellas
  const pawPrints = [
    { x: width * 0.1, y: height * 0.15, rotation: 25, scale: 1.3 },
    { x: width * 0.8, y: height * 0.1, rotation: -15, scale: 1.1 },
    { x: width * 0.2, y: height * 0.35, rotation: 45, scale: 1.4 },
    { x: width * 0.85, y: height * 0.3, rotation: -30, scale: 1.2 },
    { x: width * 0.15, y: height * 0.55, rotation: 15, scale: 1.35 },
    { x: width * 0.75, y: height * 0.5, rotation: -20, scale: 1.25 },
    { x: width * 0.3, y: height * 0.7, rotation: 35, scale: 1.15 },
    { x: width * 0.9, y: height * 0.65, rotation: -25, scale: 1.4 },
    { x: width * 0.1, y: height * 0.85, rotation: 20, scale: 1.2 },
    { x: width * 0.7, y: height * 0.8, rotation: -35, scale: 1.3 },
    { x: width * 0.4, y: height * 0.25, rotation: -10, scale: 1.25 },
    { x: width * 0.6, y: height * 0.45, rotation: 40, scale: 1.1 },
    { x: width * 0.35, y: height * 0.9, rotation: -15, scale: 1.3 },
    { x: width * 0.5, y: height * 0.12, rotation: 10, scale: 1.2 },
  ];

  // Colores del gradiente según el tema
  const gradientStart = activeTheme === 'dark' ? '#1E1E1E' : '#FFFFFF';
  const gradientEnd = activeTheme === 'dark' ? '#0A0A0A' : '#E8F4FD';
  
  // Color de las huellas
  const pawColor = activeTheme === 'dark' ? '#5BA3FF' : '#7AB8FF';

  return (
    <View style={styles.container}>
      <View style={styles.background}>
        <Svg height="100%" width="100%" style={StyleSheet.absoluteFillObject}>
          {/* Definir el gradiente */}
          <Defs>
            <LinearGradient id="bgGradient" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={gradientStart} stopOpacity="1" />
              <Stop offset="1" stopColor={gradientEnd} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          
          {/* Rectángulo con gradiente de fondo */}
          <Rect x="0" y="0" width={width} height={height} fill="url(#bgGradient)" />
          
          {/* Huellas */}
          {pawPrints.map((props, index) => (
            <PawPrint key={index} {...props} fillColor={pawColor} />
          ))}
        </Svg>
      </View>
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
  },
});