import React, { useRef, useState } from 'react';
import { View, PanResponder, StyleSheet } from 'react-native';

interface JoystickProps {
  size?: number;
  onMove: (dx: number, dy: number) => void;
  onEnd: () => void;
}

export const Joystick: React.FC<JoystickProps> = ({ size = 112, onMove, onEnd }) => {
  const radius = size / 2;
  const knobRadius = size * 0.24;
  const maxDist = radius - knobRadius - 4;
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        let dx = gesture.dx;
        let dy = gesture.dy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxDist) {
          dx = (dx / dist) * maxDist;
          dy = (dy / dist) * maxDist;
        }
        setKnob({ x: dx, y: dy });
        onMove(dx / maxDist, dy / maxDist);
      },
      onPanResponderRelease: () => {
        setKnob({ x: 0, y: 0 });
        onEnd();
      },
      onPanResponderTerminate: () => {
        setKnob({ x: 0, y: 0 });
        onEnd();
      },
    })
  ).current;

  return (
    <View
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: radius,
        },
      ]}
      {...panResponder.panHandlers}
    >
      <View
        style={[
          styles.knob,
          {
            width: knobRadius * 2,
            height: knobRadius * 2,
            borderRadius: knobRadius,
            transform: [{ translateX: knob.x }, { translateY: knob.y }],
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  knob: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
