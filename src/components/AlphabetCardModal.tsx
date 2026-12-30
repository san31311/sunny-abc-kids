import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { UI_STRINGS } from '../data/alphabet';
import { tapHaptic } from '../services/haptics';
import {
  getLetterWordClipId,
  getVowelClipId,
  playClips,
} from '../services/speech';
import { Colors, Radii } from '../theme/colors';
import { Language, LetterItem } from '../types';

interface AlphabetCardModalProps {
  visible: boolean;
  letter: LetterItem | null;
  language: Language;
  soundEnabled: boolean;
  slowSpeech: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onTrace: (letter: LetterItem) => void;
}

export function AlphabetCardModal({
  visible,
  letter,
  language,
  soundEnabled,
  slowSpeech,
  onClose,
  onPrev,
  onNext,
  onTrace,
}: AlphabetCardModalProps) {
  const strings = UI_STRINGS[language];
  const bounce = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (visible && letter) {
      bounce.setValue(0.88);
      Animated.spring(bounce, {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }).start();
      playClips(
        [getLetterWordClipId(letter)],
        {
          language: letter.language,
          enabled: soundEnabled,
          slow: slowSpeech,
        },
        letter.speakWord
      );
    }
  }, [visible, letter?.id]);

  if (!letter) return null;

  const pulseAndPlay = (clipId: string, fallbackText: string) => {
    tapHaptic();
    Animated.sequence([
      Animated.timing(bounce, {
        toValue: 1.04,
        duration: 90,
        useNativeDriver: true,
      }),
      Animated.spring(bounce, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
    playClips(
      [clipId],
      {
        language: letter.language,
        enabled: soundEnabled,
        slow: slowSpeech,
      },
      fallbackText
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <Animated.View
          style={[
            styles.card,
            { backgroundColor: letter.tint, borderColor: letter.color },
            { transform: [{ scale: bounce }] },
          ]}
        >
          {/* Close Button */}
          <Pressable
            onPress={() => {
              tapHaptic();
              onClose();
            }}
            style={styles.closeBtn}
            accessibilityLabel={strings.close}
          >
            <Text style={styles.closeText}>✕</Text>
          </Pressable>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Giant Tappable Letter */}
            <Pressable
              onPress={() =>
                pulseAndPlay(getLetterWordClipId(letter), letter.speakWord)
              }
              style={({ pressed }) => [
                styles.heroArea,
                pressed && { transform: [{ scale: 0.96 }] },
              ]}
            >
              <Text style={[styles.bigLetter, { color: letter.color }]}>
                {letter.display}
              </Text>
              <View style={styles.emojiCircle}>
                <Text style={styles.bigEmoji}>{letter.emoji}</Text>
              </View>
              <Text style={styles.wordText}>{letter.word}</Text>
            </Pressable>

            {/* Primary Hear Button */}
            <Pressable
              onPress={() =>
                pulseAndPlay(getLetterWordClipId(letter), letter.speakWord)
              }
              style={({ pressed }) => [
                styles.hearBtn,
                { backgroundColor: letter.color },
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.hearBtnIcon}>🔊</Text>
              <Text style={styles.hearBtnText}>{strings.hearLetter}</Text>
            </Pressable>

            {/* Arabic Vowel Sounds (Fatha / Kasra / Damma) */}
            {letter.vowels && letter.vowels.length > 0 && (
              <View style={styles.vowelsSection}>
                <Text style={styles.vowelsTitle}>{strings.vowelsTitle}</Text>
                <View style={styles.vowelsRow}>
                  {letter.vowels.map((v) => (
                    <Pressable
                      key={v.id}
                      onPress={() =>
                        pulseAndPlay(getVowelClipId(letter, v), v.speakText)
                      }
                      style={({ pressed }) => [
                        styles.vowelPill,
                        { borderColor: v.color },
                        pressed && styles.btnPressed,
                      ]}
                    >
                      <Text style={[styles.vowelSyllable, { color: v.color }]}>
                        {v.syllable}
                      </Text>
                      <Text style={styles.vowelLabel}>
                        {language === 'ar' ? v.labelAr : v.labelEn}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* Action Row: Prev | Trace It | Next */}
            <View style={styles.navRow}>
              <Pressable
                onPress={() => {
                  tapHaptic();
                  onPrev();
                }}
                style={({ pressed }) => [
                  styles.arrowBtn,
                  pressed && styles.btnPressed,
                ]}
                accessibilityLabel="Previous letter"
              >
                <Text style={styles.arrowText}>◀</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  tapHaptic();
                  onTrace(letter);
                }}
                style={({ pressed }) => [
                  styles.traceBtn,
                  pressed && styles.btnPressed,
                ]}
              >
                <Text style={styles.traceBtnText}>✏️ {strings.traceThis}</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  tapHaptic();
                  onNext();
                }}
                style={({ pressed }) => [
                  styles.arrowBtn,
                  pressed && styles.btnPressed,
                ]}
                accessibilityLabel="Next letter"
              >
                <Text style={styles.arrowText}>▶</Text>
              </Pressable>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(46, 41, 78, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    borderRadius: Radii.xl,
    borderWidth: 5,
    paddingTop: 18,
    paddingBottom: 18,
    paddingHorizontal: 18,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 12,
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 5,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  closeText: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.ink,
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  heroArea: {
    alignItems: 'center',
    width: '100%',
  },
  bigLetter: {
    fontSize: 96,
    fontWeight: '900',
    lineHeight: 118,
    textAlign: 'center',
  },
  emojiCircle: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Colors.surface,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginVertical: 4,
  },
  bigEmoji: {
    fontSize: 66,
  },
  wordText: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.ink,
    marginTop: 8,
    textAlign: 'center',
  },
  hearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: Radii.pill,
    marginTop: 14,
    minWidth: 190,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 4,
  },
  hearBtnIcon: {
    fontSize: 22,
  },
  hearBtnText: {
    color: Colors.surface,
    fontSize: 19,
    fontWeight: '900',
  },
  vowelsSection: {
    width: '100%',
    marginTop: 18,
    alignItems: 'center',
  },
  vowelsTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.inkSoft,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  vowelsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    justifyContent: 'center',
  },
  vowelPill: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    borderWidth: 3,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 82,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  vowelSyllable: {
    fontSize: 36,
    fontWeight: '800',
    lineHeight: 48,
  },
  vowelLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.inkSoft,
    marginTop: 2,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 18,
    gap: 10,
  },
  arrowBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surface,
    borderWidth: 2.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 22,
    color: Colors.ink,
    fontWeight: '900',
  },
  traceBtn: {
    flex: 1,
    height: 56,
    borderRadius: Radii.pill,
    backgroundColor: Colors.sunshine,
    borderBottomWidth: 4,
    borderBottomColor: Colors.sunshineDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  traceBtnText: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.ink,
  },
  btnPressed: {
    transform: [{ scale: 0.94 }],
  },
});
