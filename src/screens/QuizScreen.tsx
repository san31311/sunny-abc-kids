import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { UI_STRINGS } from '../data/alphabet';
import { gentleHaptic, successHaptic, tapHaptic } from '../services/haptics';
import {
  getLetterClipId,
  getLetterWordClipId,
  getPhraseClipId,
  playClips,
} from '../services/speech';
import { Colors, Radii } from '../theme/colors';
import { Language, LetterItem } from '../types';

interface QuizScreenProps {
  language: Language;
  letters: LetterItem[];
  soundEnabled: boolean;
  slowSpeech: boolean;
  onMarkExplored: (letterId: string) => void;
}

interface QuizRound {
  target: LetterItem;
  choices: LetterItem[];
}

function buildRound(letters: LetterItem[], previousTargetId?: string): QuizRound {
  const pool =
    letters.length > 1
      ? letters.filter((l) => l.id !== previousTargetId)
      : letters;
  const target = pool[Math.floor(Math.random() * pool.length)];

  const distractors: LetterItem[] = [];
  const shuffled = [...letters].sort(() => Math.random() - 0.5);
  for (const candidate of shuffled) {
    if (candidate.id !== target.id && distractors.length < 3) {
      distractors.push(candidate);
    }
  }
  const choices = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { target, choices };
}

export function QuizScreen({
  language,
  letters,
  soundEnabled,
  slowSpeech,
  onMarkExplored,
}: QuizScreenProps) {
  const strings = UI_STRINGS[language];
  const [round, setRound] = useState<QuizRound>(() => buildRound(letters));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [streak, setStreak] = useState(0);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const speakPrompt = useCallback(
    (target: LetterItem) => {
      playClips(
        [getPhraseClipId(language, 'quiz_find'), getLetterClipId(target)],
        {
          language,
          enabled: soundEnabled,
          slow: slowSpeech,
        },
        `${strings.quizFindPrompt} ${target.speakName}`
      );
    },
    [language, soundEnabled, slowSpeech, strings.quizFindPrompt]
  );

  // Reset round cleanly when language changes
  useEffect(() => {
    const nextRound = buildRound(letters);
    setRound(nextRound);
    setSelectedId(null);
    setStatus('idle');
    speakPrompt(nextRound.target);
  }, [language]);

  const handleNext = () => {
    tapHaptic();
    const nextRound = buildRound(letters, round.target.id);
    setRound(nextRound);
    setSelectedId(null);
    setStatus('idle');
    speakPrompt(nextRound.target);
  };

  const handlePick = (choice: LetterItem) => {
    if (status === 'correct') return;
    setSelectedId(choice.id);

    if (choice.id === round.target.id) {
      setStatus('correct');
      setStreak((s) => s + 1);
      onMarkExplored(choice.id);
      successHaptic();
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.09,
          duration: 140,
          useNativeDriver: true,
        }),
        Animated.spring(pulseAnim, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]).start();
      playClips(
        [getPhraseClipId(language, 'quiz_right'), getLetterWordClipId(choice)],
        {
          language,
          enabled: soundEnabled,
          slow: slowSpeech,
          pitch: 1.15,
        },
        `${strings.quizRight} ${choice.speakName}! ${choice.word}`
      );
    } else {
      setStatus('wrong');
      gentleHaptic();
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 8, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 5, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
      ]).start();
      playClips(
        [getPhraseClipId(language, 'quiz_try')],
        {
          language,
          enabled: soundEnabled,
          slow: slowSpeech,
        },
        strings.quizTryAgain
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* Streak + Title */}
      <View style={styles.topRow}>
        <Text style={styles.title}>{strings.quizTitle}</Text>
        <View style={styles.streakPill}>
          <Text style={styles.streakText}>🏆 {streak}</Text>
        </View>
      </View>

      {/* Big Replay Speaker Button */}
      <Pressable
        onPress={() => {
          tapHaptic();
          speakPrompt(round.target);
        }}
        style={({ pressed }) => [
          styles.listenCard,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.listenIcon}>🔊</Text>
        <Text style={styles.listenText}>{strings.listenAgain}</Text>
      </Pressable>

      {/* Gentle Feedback Banner */}
      <View style={styles.feedbackSlot}>
        {status === 'correct' && (
          <View style={[styles.feedbackPill, { backgroundColor: Colors.successBg }]}>
            <Text style={styles.feedbackText}>
              🎉 {strings.quizRight} {round.target.display}!
            </Text>
          </View>
        )}
        {status === 'wrong' && (
          <View style={[styles.feedbackPill, { backgroundColor: Colors.warnBg }]}>
            <Text style={styles.feedbackText}>💛 {strings.quizTryAgain}</Text>
          </View>
        )}
      </View>

      {/* 2x2 Giant Choice Cards */}
      <View style={styles.grid}>
        {round.choices.map((choice) => {
          const isSelected = selectedId === choice.id;
          const isCorrectChoice = status === 'correct' && choice.id === round.target.id;
          const isWrongChoice = status === 'wrong' && isSelected;

          return (
            <Animated.View
              key={choice.id}
              style={[
                styles.choiceWrapper,
                isCorrectChoice && { transform: [{ scale: pulseAnim }] },
                isWrongChoice && { transform: [{ translateX: shakeAnim }] },
              ]}
            >
              <Pressable
                onPress={() => handlePick(choice)}
                style={({ pressed }) => [
                  styles.choiceCard,
                  {
                    backgroundColor: isCorrectChoice
                      ? Colors.mint
                      : choice.tint,
                    borderColor: isCorrectChoice
                      ? Colors.mintDark
                      : isWrongChoice
                        ? Colors.sunshineDark
                        : choice.color,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.choiceLetter,
                    { color: isCorrectChoice ? Colors.surface : choice.color },
                  ]}
                >
                  {choice.display}
                </Text>
                <Text style={styles.choiceEmoji}>{choice.emoji}</Text>
                {isCorrectChoice && <Text style={styles.checkBadge}>⭐</Text>}
              </Pressable>
            </Animated.View>
          );
        })}
      </View>

      {/* Next Question Button */}
      <Pressable
        onPress={handleNext}
        style={({ pressed }) => [
          styles.nextBtn,
          status === 'correct' && styles.nextBtnActive,
          pressed && styles.pressed,
        ]}
      >
        <Text
          style={[
            styles.nextBtnText,
            status === 'correct' && { color: Colors.ink },
          ]}
        >
          {strings.nextQuestion} ▶
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 14,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRow: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.ink,
  },
  streakPill: {
    backgroundColor: Colors.sunshine,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  streakText: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.ink,
  },
  listenCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: Colors.sky,
    borderRadius: Radii.xl,
    paddingHorizontal: 30,
    paddingVertical: 18,
    width: '100%',
    maxWidth: 420,
    borderBottomWidth: 6,
    borderBottomColor: Colors.skyDark,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  listenIcon: {
    fontSize: 32,
  },
  listenText: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.surface,
  },
  feedbackSlot: {
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedbackPill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: Radii.pill,
  },
  feedbackText: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.ink,
  },
  grid: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    justifyContent: 'center',
  },
  choiceWrapper: {
    width: '47%',
  },
  choiceCard: {
    width: '100%',
    minHeight: 142,
    borderRadius: Radii.xl,
    borderWidth: 4,
    borderBottomWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  choiceLetter: {
    fontSize: 54,
    fontWeight: '900',
    lineHeight: 66,
  },
  choiceEmoji: {
    fontSize: 32,
    marginTop: 2,
  },
  checkBadge: {
    position: 'absolute',
    top: 10,
    right: 12,
    fontSize: 22,
  },
  nextBtn: {
    width: '100%',
    maxWidth: 420,
    paddingVertical: 16,
    borderRadius: Radii.pill,
    backgroundColor: Colors.surface,
    borderWidth: 2.5,
    borderColor: Colors.border,
    borderBottomWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnActive: {
    backgroundColor: Colors.sunshine,
    borderColor: Colors.sunshineDark,
  },
  nextBtnText: {
    fontSize: 19,
    fontWeight: '900',
    color: Colors.inkSoft,
  },
  pressed: {
    transform: [{ scale: 0.95 }],
  },
});
