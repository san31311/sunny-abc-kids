import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {
  ARABIC_LETTERS,
  ENGLISH_LETTERS,
  UI_STRINGS,
} from '../data/alphabet';
import { tapHaptic } from '../services/haptics';
import { Colors, Radii } from '../theme/colors';
import { Language } from '../types';

interface SettingsModalProps {
  visible: boolean;
  language: Language;
  soundEnabled: boolean;
  slowSpeech: boolean;
  exploredEnCount: number;
  tracedEnCount: number;
  exploredArCount: number;
  tracedArCount: number;
  onToggleSound: (value: boolean) => void;
  onToggleSlowSpeech: (value: boolean) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  visible,
  language,
  soundEnabled,
  slowSpeech,
  exploredEnCount,
  tracedEnCount,
  exploredArCount,
  tracedArCount,
  onToggleSound,
  onToggleSlowSpeech,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const strings = UI_STRINGS[language];
  const [resetMessage, setResetMessage] = useState(false);

  const handleReset = () => {
    tapHaptic();
    onResetProgress();
    setResetMessage(true);
    setTimeout(() => setResetMessage(false), 2000);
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

        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>🔒 {strings.settingsTitle}</Text>
            <Pressable
              onPress={() => {
                tapHaptic();
                onClose();
              }}
              style={styles.closeBtn}
            >
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          {/* Voice Toggles */}
          <View style={styles.row}>
            <Text style={styles.label}>🔊 {strings.soundLabel}</Text>
            <Switch
              value={soundEnabled}
              onValueChange={onToggleSound}
              trackColor={{ false: '#DFD6C7', true: Colors.mint }}
              thumbColor={Colors.surface}
            />
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>🐢 {strings.slowSpeechLabel}</Text>
            <Switch
              value={slowSpeech}
              onValueChange={onToggleSlowSpeech}
              trackColor={{ false: '#DFD6C7', true: Colors.sky }}
              thumbColor={Colors.surface}
            />
          </View>

          {/* Progress Summary */}
          <Text style={styles.sectionTitle}>{strings.progressLabel}</Text>

          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: '#E6F7FD' }]}>
              <Text style={styles.statTitle}>{strings.englishProgress}</Text>
              <Text style={styles.statValue}>
                ⭐ {exploredEnCount}/{ENGLISH_LETTERS.length}
              </Text>
              <Text style={styles.statSub}>
                ✏️ {tracedEnCount}/{ENGLISH_LETTERS.length} {strings.traced}
              </Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: '#E5FAF1' }]}>
              <Text style={styles.statTitle}>{strings.arabicProgress}</Text>
              <Text style={styles.statValue}>
                ⭐ {exploredArCount}/{ARABIC_LETTERS.length}
              </Text>
              <Text style={styles.statSub}>
                ✏️ {tracedArCount}/{ARABIC_LETTERS.length} {strings.traced}
              </Text>
            </View>
          </View>

          {/* Reset Progress */}
          <Pressable
            onPress={handleReset}
            style={({ pressed }) => [
              styles.resetBtn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.resetText}>
              {resetMessage ? `✅ ${strings.resetDone}` : `🗑️ ${strings.resetProgress}`}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(46, 41, 78, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Colors.cream,
    borderRadius: Radii.xl,
    padding: 20,
    borderWidth: 3,
    borderColor: Colors.border,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.ink,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.ink,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.ink,
    flex: 1,
    paddingRight: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: Radii.md,
    padding: 12,
    borderWidth: 2,
    borderColor: Colors.surface,
    alignItems: 'center',
    gap: 4,
  },
  statTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.inkSoft,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.ink,
  },
  statSub: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.inkSoft,
  },
  resetBtn: {
    marginTop: 4,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.danger,
    borderRadius: Radii.pill,
    paddingVertical: 12,
    alignItems: 'center',
  },
  resetText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.danger,
  },
});
