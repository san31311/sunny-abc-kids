import React, { useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { UI_STRINGS } from '../data/alphabet';
import { tapHaptic } from '../services/haptics';
import { Colors, Radii } from '../theme/colors';
import { Language } from '../types';

interface TopBarProps {
  language: Language;
  exploredCount: number;
  totalCount: number;
  onToggleLanguage: (next: Language) => void;
  onOpenSettings: () => void;
}

const HOLD_DURATION_MS = 1200;

export function TopBar({
  language,
  exploredCount,
  totalCount,
  onToggleLanguage,
  onOpenSettings,
}: TopBarProps) {
  const strings = UI_STRINGS[language];
  const [showHoldHint, setShowHoldHint] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handlePressIn = () => {
    progress.setValue(0);
    animRef.current = Animated.timing(progress, {
      toValue: 1,
      duration: HOLD_DURATION_MS,
      useNativeDriver: false,
    });
    animRef.current.start(({ finished }) => {
      if (finished) {
        tapHaptic();
        progress.setValue(0);
        setShowHoldHint(false);
        onOpenSettings();
      }
    });
  };

  const handlePressOut = () => {
    if (animRef.current) {
      animRef.current.stop();
    }
    Animated.timing(progress, {
      toValue: 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  };

  const handleQuickTap = () => {
    setShowHoldHint(true);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => setShowHoldHint(false), 1800);
  };

  const fillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {/* App Badge + Progress */}
        <View style={styles.leftGroup}>
          <View style={styles.logoBubble}>
            <Text style={styles.logoEmoji}>☀️</Text>
          </View>
          <View>
            <Text style={styles.title}>{strings.appTitle}</Text>
            <View style={styles.starPill}>
              <Text style={styles.starText}>
                ⭐ {exploredCount}/{totalCount}
              </Text>
            </View>
          </View>
        </View>

        {/* Right Controls: EN / ع Toggle + Hold-to-Open Settings */}
        <View style={styles.rightGroup}>
          <View style={styles.langToggle} accessibilityRole="tablist">
            <Pressable
              onPress={() => {
                if (language !== 'en') {
                  tapHaptic();
                  onToggleLanguage('en');
                }
              }}
              style={[
                styles.langOption,
                language === 'en' && styles.langOptionActive,
              ]}
              accessibilityLabel="Switch to English"
            >
              <Text
                style={[
                  styles.langText,
                  language === 'en' && styles.langTextActive,
                ]}
              >
                EN
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (language !== 'ar') {
                  tapHaptic();
                  onToggleLanguage('ar');
                }
              }}
              style={[
                styles.langOption,
                language === 'ar' && styles.langOptionActive,
              ]}
              accessibilityLabel="Switch to Arabic"
            >
              <Text
                style={[
                  styles.langText,
                  styles.langTextAr,
                  language === 'ar' && styles.langTextActive,
                ]}
              >
                ع
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={handleQuickTap}
            style={styles.settingsBtn}
            accessibilityLabel={strings.holdSettings}
          >
            <Animated.View style={[styles.holdFill, { width: fillWidth }]} />
            <Text style={styles.settingsIcon}>⚙️</Text>
          </Pressable>
        </View>
      </View>

      {showHoldHint && (
        <View style={styles.hintBanner}>
          <Text style={styles.hintText}>🔒 {strings.holdSettings}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
    zIndex: 10,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  logoBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.sunshine,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.surface,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 3,
  },
  logoEmoji: {
    fontSize: 22,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.ink,
    letterSpacing: -0.3,
  },
  starPill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginTop: 1,
  },
  starText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.inkSoft,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    padding: 4,
    borderRadius: Radii.pill,
    borderWidth: 2,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  langOption: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    minWidth: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langOptionActive: {
    backgroundColor: Colors.sky,
  },
  langText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.inkSoft,
  },
  langTextAr: {
    fontSize: 17,
    lineHeight: 20,
  },
  langTextActive: {
    color: Colors.surface,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  holdFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: Colors.sunshine,
    opacity: 0.75,
  },
  settingsIcon: {
    fontSize: 20,
  },
  hintBanner: {
    position: 'absolute',
    right: 16,
    top: 58,
    backgroundColor: Colors.ink,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 5,
  },
  hintText: {
    color: Colors.surface,
    fontSize: 12,
    fontWeight: '700',
  },
});
