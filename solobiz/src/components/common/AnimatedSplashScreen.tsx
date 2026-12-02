import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { BrandLogo } from '@/components/ui/BrandLogo';
import { COLORS } from '@/constants/theme';

interface AnimatedSplashScreenProps {
  isReady: boolean;
  onFinish: () => void;
}

const MIN_DISPLAY_MS = 1100;
const EXIT_DURATION_MS = 360;
const PROGRESS_TRACK_WIDTH = 88;
const PROGRESS_BAR_WIDTH = 36;

export function AnimatedSplashScreen({
  isReady,
  onFinish,
}: AnimatedSplashScreenProps) {
  const insets = useSafeAreaInsets();
  const useNativeDriver = Platform.OS !== 'web';

  const [isExiting, setIsExiting] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  const [overlayOpacity] = useState(() => new Animated.Value(1));
  const [lockupScale] = useState(() => new Animated.Value(1));
  const [logoScale] = useState(() => new Animated.Value(0.84));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [haloScale] = useState(() => new Animated.Value(0.92));
  const [haloOpacity] = useState(() => new Animated.Value(0.45));
  const [textOpacity] = useState(() => new Animated.Value(0));
  const [textTranslateY] = useState(() => new Animated.Value(12));
  const [progressTranslateX] = useState(
    () => new Animated.Value(-PROGRESS_BAR_WIDTH),
  );

  const hasStartedExitRef = useRef(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, MIN_DISPLAY_MS);

    const entranceAnim = Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 7,
          tension: 65,
          useNativeDriver,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 340,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
        Animated.timing(textTranslateY, {
          toValue: 0,
          duration: 340,
          easing: Easing.out(Easing.cubic),
          useNativeDriver,
        }),
      ]),
    ]);

    const haloPulseAnim = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(haloScale, {
            toValue: 1.14,
            duration: 1300,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
          Animated.timing(haloOpacity, {
            toValue: 0.85,
            duration: 1300,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
        ]),
        Animated.parallel([
          Animated.timing(haloScale, {
            toValue: 0.92,
            duration: 1300,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
          Animated.timing(haloOpacity, {
            toValue: 0.45,
            duration: 1300,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver,
          }),
        ]),
      ]),
    );

    const progressLoopAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(progressTranslateX, {
          toValue: PROGRESS_TRACK_WIDTH,
          duration: 950,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver,
        }),
        Animated.timing(progressTranslateX, {
          toValue: -PROGRESS_BAR_WIDTH,
          duration: 0,
          useNativeDriver,
        }),
      ]),
    );

    entranceAnim.start();
    haloPulseAnim.start();
    progressLoopAnim.start();

    return () => {
      clearTimeout(timer);
      entranceAnim.stop();
      haloPulseAnim.stop();
      progressLoopAnim.stop();
    };
  }, [
    haloOpacity,
    haloScale,
    logoOpacity,
    logoScale,
    progressTranslateX,
    textOpacity,
    textTranslateY,
    useNativeDriver,
  ]);

  useEffect(() => {
    if (!isReady || !minTimeElapsed || hasStartedExitRef.current) {
      return;
    }

    hasStartedExitRef.current = true;
    setIsExiting(true);

    const exitAnim = Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: EXIT_DURATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }),
      Animated.timing(lockupScale, {
        toValue: 1.04,
        duration: EXIT_DURATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }),
    ]);

    exitAnim.start(({ finished }) => {
      if (finished) {
        onFinishRef.current();
      } else {
        onFinishRef.current();
      }
    });
  }, [isReady, lockupScale, minTimeElapsed, overlayOpacity, useNativeDriver]);

  return (
    <Animated.View
      pointerEvents={isExiting ? 'none' : 'auto'}
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        { opacity: overlayOpacity },
      ]}
    >
      {/* Subtle obsidian dot-matrix and centered warm radial ember glow */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="splashEmber" cx="50%" cy="46%" rx="58%" ry="40%">
              <Stop offset="0%" stopColor={COLORS.brand} stopOpacity={0.24} />
              <Stop offset="55%" stopColor={COLORS.brand} stopOpacity={0.06} />
              <Stop offset="100%" stopColor={COLORS.canvas} stopOpacity={0} />
            </RadialGradient>
            <Pattern
              id="splashDotGrid"
              width="22"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <Circle cx="2" cy="2" r="1" fill="#FFFFFF" fillOpacity={0.045} />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#splashDotGrid)" />
          <Rect width="100%" height="100%" fill="url(#splashEmber)" />
        </Svg>
      </View>

      {/* Centered brand lockup */}
      <Animated.View
        style={[
          styles.centerLockup,
          {
            transform: [{ scale: lockupScale }],
          },
        ]}
      >
        <View style={styles.logoWrapper}>
          <Animated.View
            style={[
              styles.halo,
              {
                opacity: haloOpacity,
                transform: [{ scale: haloScale }],
              },
            ]}
          />
          <Animated.View
            style={{
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            }}
          >
            <BrandLogo size={88} />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.wordmarkContainer,
            {
              opacity: textOpacity,
              transform: [{ translateY: textTranslateY }],
            },
          ]}
        >
          <Text style={styles.wordmark}>SoloBiz</Text>
          <Text style={styles.subtitle}>Kelola Bisnis Lebih Terarah</Text>
        </Animated.View>
      </Animated.View>

      {/* Minimal bottom progress indicator */}
      <View
        style={[
          styles.bottomIndicatorContainer,
          { bottom: Math.max(insets.bottom, 20) + 28 },
        ]}
      >
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                transform: [{ translateX: progressTranslateX }],
              },
            ]}
          />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  centerLockup: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  logoWrapper: {
    width: 124,
    height: 124,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(242, 92, 25, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(242, 92, 25, 0.22)',
  },
  wordmarkContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  wordmark: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.6,
    color: COLORS.textPrimary,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  bottomIndicatorContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    width: PROGRESS_TRACK_WIDTH,
    height: 3,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceElevated,
    overflow: 'hidden',
  },
  progressBar: {
    width: PROGRESS_BAR_WIDTH,
    height: 3,
    borderRadius: 999,
    backgroundColor: COLORS.brand,
  },
});
