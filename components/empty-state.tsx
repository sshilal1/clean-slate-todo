import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { Timing } from '@/constants/theme';
import { useDisplayPreferences } from '@/contexts/display-preferences-context';
import { useTheme } from '@/contexts/theme-context';
import { useFont } from '@/contexts/font-context';

export function EmptyState({ text = 'A clean slate' }: { text?: string }) {
  const { colors } = useTheme();
  const { fontStyle } = useFont();
  const { textSize } = useDisplayPreferences();

  const breathe = useSharedValue(0.96);

  useEffect(() => {
    // Subtle breathing animation
    breathe.value = withRepeat(
      withTiming(1, {
        duration: Timing.breathe,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
  }, [breathe]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathe.value }],
    opacity: 0.5 + (breathe.value - 0.96) * 2,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.circle, { backgroundColor: colors.accentFaint }, animatedStyle]} />
      <Animated.Text style={[styles.text, { color: colors.textFaint, fontSize: textSize(18) }, fontStyle]}>
        {text}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100,
  },
  circle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 24,
  },
  text: {
    fontSize: 18,
    fontWeight: '300',
    letterSpacing: 1,
  },
});
