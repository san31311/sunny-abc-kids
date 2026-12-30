import React, { useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { UI_STRINGS } from '../data/alphabet';
import { successHaptic, tapHaptic } from '../services/haptics';
import {
  getLetterClipId,
  getLetterWordClipId,
  getPhraseClipId,
  playClips,
} from '../services/speech';
import { Colors, Radii, TraceColors } from '../theme/colors';
import { Language, LetterItem } from '../types';

interface TraceScreenProps {
  language: Language;
  letters: LetterItem[];
  currentIndex: number;
  tracedIds: string[];
  soundEnabled: boolean;
  slowSpeech: boolean;
  onChangeIndex: (index: number) => void;
  onMarkTraced: (letterId: string) => void;
}

interface Stroke {
  color: string;
  d: string;
}

export function TraceScreen({
  language,
  letters,
  currentIndex,
  tracedIds,
  soundEnabled,
  slowSpeech,
  onChangeIndex,
  onMarkTraced,
}: TraceScreenProps) {
  const strings = UI_STRINGS[language];
  const { width } = useWindowDimensions();
  const canvasSize = Math.min(340, Math.max(260, width - 48));

  const safeIndex = Math.max(0, Math.min(letters.length - 1, currentIndex));
  const letter = letters[safeIndex];
  const isTraced = tracedIds.includes(letter.id);

  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentPath, setCurrentPath] = useState<string>('');
  const [brushColor, setBrushColor] = useState<string>(TraceColors[0]);
  const [celebrating, setCelebrating] = useState(false);

  const activePathRef = useRef<string>('');
  const brushColorRef = useRef<string>(brushColor);
  brushColorRef.current = brushColor;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const start = `M ${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
          activePathRef.current = start;
          setCurrentPath(start);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const next = `${activePathRef.current} L ${locationX.toFixed(1)} ${locationY.toFixed(1)}`;
          activePathRef.current = next;
          setCurrentPath(next);
        },
        onPanResponderRelease: () => {
          if (activePathRef.current) {
            const finished: Stroke = {
              color: brushColorRef.current,
              d: activePathRef.current,
            };
            setStrokes((prev) => [...prev, finished]);
          }
          activePathRef.current = '';
          setCurrentPath('');
        },
        onPanResponderTerminate: () => {
          if (activePathRef.current) {
            const finished: Stroke = {
              color: brushColorRef.current,
              d: activePathRef.current,
            };
            setStrokes((prev) => [...prev, finished]);
          }
          activePathRef.current = '';
          setCurrentPath('');
        },
      }),
    []
  );

  const clearCanvas = () => {
    setStrokes([]);
    setCurrentPath('');
    activePathRef.current = '';
    setCelebrating(false);
  };

  const handleSelectIndex = (nextIdx: number) => {
    const wrapped = (nextIdx + letters.length) % letters.length;
    clearCanvas();
    onChangeIndex(wrapped);
    playClips(
      [getLetterClipId(letters[wrapped])],
      {
        language,
        enabled: soundEnabled,
        slow: slowSpeech,
      },
      letters[wrapped].speakName
    );
  };

  const handleDone = () => {
    successHaptic();
    onMarkTraced(letter.id);
    setCelebrating(true);
    playClips(
      [getPhraseClipId(language, 'trace_praise'), getLetterClipId(letter)],
      {
        language,
        enabled: soundEnabled,
        slow: slowSpeech,
        pitch: 1.15,
      },
      `${strings.tracedPraise} ${letter.speakName}`
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Row with Current Letter Preview */}
      <View style={styles.headerCard}>
        <Pressable
          onPress={() => handleSelectIndex(safeIndex - 1)}
          style={({ pressed }) => [styles.navArrow, pressed && styles.pressed]}
          accessibilityLabel="Previous letter"
        >
          <Text style={styles.navArrowText}>◀</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            tapHaptic();
            playClips(
              [getLetterWordClipId(letter)],
              {
                language,
                enabled: soundEnabled,
                slow: slowSpeech,
              },
              letter.speakWord
            );
          }}
          style={styles.headerCenter}
        >
          <View style={styles.headerBadgeRow}>
            <Text style={styles.headerEmoji}>{letter.emoji}</Text>
            <Text style={[styles.headerLetter, { color: letter.color }]}>
              {letter.display}
            </Text>
            {isTraced && <Text style={styles.doneStar}>⭐</Text>}
          </View>
          <Text style={styles.headerHint}>{strings.traceHint}</Text>
        </Pressable>

        <Pressable
          onPress={() => handleSelectIndex(safeIndex + 1)}
          style={({ pressed }) => [styles.navArrow, pressed && styles.pressed]}
          accessibilityLabel="Next letter"
        >
          <Text style={styles.navArrowText}>▶</Text>
        </Pressable>
      </View>

      {/* Tracing Canvas */}
      <View
        style={[
          styles.canvasCard,
          {
            width: canvasSize,
            height: canvasSize,
            borderColor: celebrating ? Colors.sunshine : letter.color,
          },
        ]}
        {...panResponder.panHandlers}
      >
        <Svg width={canvasSize} height={canvasSize}>
          {/* Soft Dashed Letter Guide */}
          <SvgText
            x={canvasSize / 2}
            y={canvasSize * (language === 'ar' ? 0.64 : 0.72)}
            fontSize={canvasSize * (language === 'ar' ? 0.62 : 0.7)}
            fontWeight="900"
            textAnchor="middle"
            fill={letter.tint}
            stroke={letter.color}
            strokeWidth={3.5}
            strokeDasharray="10, 10"
            opacity={0.75}
          >
            {letter.traceChar}
          </SvgText>

          {/* Completed Strokes */}
          {strokes.map((stroke, idx) => (
            <Path
              key={`stroke-${idx}`}
              d={stroke.d}
              stroke={stroke.color}
              strokeWidth={24}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}

          {/* Live Active Stroke */}
          {currentPath ? (
            <Path
              d={currentPath}
              stroke={brushColor}
              strokeWidth={24}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ) : null}
        </Svg>

        {celebrating && (
          <View style={styles.celebrateOverlay} pointerEvents="none">
            <Text style={styles.celebrateEmoji}>🎉 ⭐ 🎉</Text>
            <Text style={styles.celebrateText}>{strings.done}</Text>
          </View>
        )}
      </View>

      {/* Color Swatch Bar */}
      <View style={styles.swatchRow}>
        {TraceColors.map((swatch) => {
          const active = brushColor === swatch;
          return (
            <Pressable
              key={swatch}
              onPress={() => {
                tapHaptic();
                setBrushColor(swatch);
              }}
              style={[
                styles.swatch,
                { backgroundColor: swatch },
                active && styles.swatchActive,
              ]}
              accessibilityLabel={`Brush color ${swatch}`}
            />
          );
        })}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => {
            tapHaptic();
            setStrokes((prev) => prev.slice(0, -1));
            setCelebrating(false);
          }}
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.secondaryBtnText}>↩ {strings.undo}</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            tapHaptic();
            clearCanvas();
          }}
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.secondaryBtnText}>🧹 {strings.clear}</Text>
        </Pressable>

        <Pressable
          onPress={handleDone}
          style={({ pressed }) => [styles.doneBtn, pressed && styles.pressed]}
        >
          <Text style={styles.doneBtnText}>⭐ {strings.done}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 24,
    gap: 14,
  },
  headerCard: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  navArrow: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.creamDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrowText: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.ink,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerEmoji: {
    fontSize: 28,
  },
  headerLetter: {
    fontSize: 32,
    fontWeight: '900',
  },
  doneStar: {
    fontSize: 22,
  },
  headerHint: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.inkSoft,
    textAlign: 'center',
    marginTop: 2,
  },
  canvasCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    borderWidth: 5,
    overflow: 'hidden',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  celebrateOverlay: {
    position: 'absolute',
    top: 14,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  celebrateEmoji: {
    fontSize: 28,
  },
  celebrateText: {
    marginTop: 4,
    backgroundColor: Colors.sunshine,
    color: Colors.ink,
    fontSize: 18,
    fontWeight: '900',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: Colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: Radii.pill,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  swatchActive: {
    borderColor: Colors.ink,
    transform: [{ scale: 1.15 }],
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    maxWidth: 420,
  },
  secondaryBtn: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: Colors.border,
    borderBottomWidth: 4,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.ink,
  },
  doneBtn: {
    flex: 1,
    backgroundColor: Colors.mint,
    borderRadius: Radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
    borderBottomColor: Colors.mintDark,
  },
  doneBtnText: {
    fontSize: 17,
    fontWeight: '900',
    color: Colors.surface,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
});
