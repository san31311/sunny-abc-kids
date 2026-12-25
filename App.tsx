import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AlphabetCardModal } from './src/components/AlphabetCardModal';
import { TabBar } from './src/components/TabBar';
import { TopBar } from './src/components/TopBar';
import { getLettersByLanguage } from './src/data/alphabet';
import { ExploreScreen } from './src/screens/ExploreScreen';
import { QuizScreen } from './src/screens/QuizScreen';
import { SettingsModal } from './src/screens/SettingsModal';
import { TraceScreen } from './src/screens/TraceScreen';
import { stopSpeech } from './src/services/speech';
import {
  DEFAULT_STATE,
  loadPersistedState,
  savePersistedState,
} from './src/services/storage';
import { Colors } from './src/theme/colors';
import { Language, LetterItem, PersistedState, TabRoute } from './src/types';

function MainApp() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [activeTab, setActiveTab] = useState<TabRoute>('explore');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [traceIndex, setTraceIndex] = useState<number>(0);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    loadPersistedState().then((loaded) => {
      setState(loaded);
      setHydrated(true);
    });
    return () => {
      stopSpeech();
    };
  }, []);

  const updateState = (updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      const next = updater(prev);
      savePersistedState(next);
      return next;
    });
  };

  const letters = useMemo(
    () => getLettersByLanguage(state.language),
    [state.language]
  );

  const exploredIds =
    state.language === 'ar' ? state.exploredAr : state.exploredEn;
  const tracedIds = state.language === 'ar' ? state.tracedAr : state.tracedEn;

  const markExplored = (letterId: string) => {
    updateState((prev) => {
      const key = letterId.startsWith('ar-') ? 'exploredAr' : 'exploredEn';
      if (prev[key].includes(letterId)) return prev;
      return { ...prev, [key]: [...prev[key], letterId] };
    });
  };

  const markTraced = (letterId: string) => {
    updateState((prev) => {
      const exploredKey = letterId.startsWith('ar-') ? 'exploredAr' : 'exploredEn';
      const tracedKey = letterId.startsWith('ar-') ? 'tracedAr' : 'tracedEn';
      const nextExplored = prev[exploredKey].includes(letterId)
        ? prev[exploredKey]
        : [...prev[exploredKey], letterId];
      const nextTraced = prev[tracedKey].includes(letterId)
        ? prev[tracedKey]
        : [...prev[tracedKey], letterId];
      return {
        ...prev,
        [exploredKey]: nextExplored,
        [tracedKey]: nextTraced,
      };
    });
  };

  const handleToggleLanguage = (nextLang: Language) => {
    stopSpeech();
    setSelectedIndex(null);
    setTraceIndex(0);
    updateState((prev) => ({ ...prev, language: nextLang }));
  };

  const handleSelectLetter = (letter: LetterItem) => {
    const idx = letters.findIndex((item) => item.id === letter.id);
    if (idx >= 0) {
      setSelectedIndex(idx);
      markExplored(letter.id);
    }
  };

  const handleNavigateCard = (delta: number) => {
    if (selectedIndex === null) return;
    const nextIdx = (selectedIndex + delta + letters.length) % letters.length;
    setSelectedIndex(nextIdx);
    markExplored(letters[nextIdx].id);
  };

  const handleTraceFromCard = (letter: LetterItem) => {
    const idx = letters.findIndex((item) => item.id === letter.id);
    setSelectedIndex(null);
    setTraceIndex(idx >= 0 ? idx : 0);
    setActiveTab('trace');
  };

  const handleResetProgress = () => {
    updateState((prev) => ({
      ...prev,
      exploredEn: [],
      exploredAr: [],
      tracedEn: [],
      tracedAr: [],
    }));
  };

  if (!hydrated) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.coral} />
      </View>
    );
  }

  const activeCardLetter =
    selectedIndex !== null ? letters[selectedIndex] ?? null : null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      <TopBar
        language={state.language}
        exploredCount={exploredIds.length}
        totalCount={letters.length}
        onToggleLanguage={handleToggleLanguage}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <View style={styles.content}>
        {activeTab === 'explore' && (
          <ExploreScreen
            language={state.language}
            letters={letters}
            exploredIds={exploredIds}
            onSelectLetter={handleSelectLetter}
          />
        )}

        {activeTab === 'trace' && (
          <TraceScreen
            language={state.language}
            letters={letters}
            currentIndex={traceIndex}
            tracedIds={tracedIds}
            soundEnabled={state.soundEnabled}
            slowSpeech={state.slowSpeech}
            onChangeIndex={setTraceIndex}
            onMarkTraced={markTraced}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizScreen
            language={state.language}
            letters={letters}
            soundEnabled={state.soundEnabled}
            slowSpeech={state.slowSpeech}
            onMarkExplored={markExplored}
          />
        )}
      </View>

      <TabBar
        language={state.language}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          stopSpeech();
          setActiveTab(tab);
        }}
      />

      <AlphabetCardModal
        visible={activeCardLetter !== null}
        letter={activeCardLetter}
        language={state.language}
        soundEnabled={state.soundEnabled}
        slowSpeech={state.slowSpeech}
        onClose={() => {
          stopSpeech();
          setSelectedIndex(null);
        }}
        onPrev={() => handleNavigateCard(-1)}
        onNext={() => handleNavigateCard(1)}
        onTrace={handleTraceFromCard}
      />

      <SettingsModal
        visible={settingsOpen}
        language={state.language}
        soundEnabled={state.soundEnabled}
        slowSpeech={state.slowSpeech}
        exploredEnCount={state.exploredEn.length}
        tracedEnCount={state.tracedEn.length}
        exploredArCount={state.exploredAr.length}
        tracedArCount={state.tracedAr.length}
        onToggleSound={(soundEnabled) =>
          updateState((prev) => ({ ...prev, soundEnabled }))
        }
        onToggleSlowSpeech={(slowSpeech) =>
          updateState((prev) => ({ ...prev, slowSpeech }))
        }
        onResetProgress={handleResetProgress}
        onClose={() => setSettingsOpen(false)}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
