import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { UI_STRINGS } from '../data/alphabet';
import { tapHaptic } from '../services/haptics';
import { Colors, Radii } from '../theme/colors';
import { Language, TabRoute } from '../types';

interface TabBarProps {
  language: Language;
  activeTab: TabRoute;
  onSelectTab: (tab: TabRoute) => void;
}

const TAB_CONFIG: Array<{
  route: TabRoute;
  emoji: string;
  activeColor: string;
  activeBorder: string;
  labelKey: 'tabExplore' | 'tabTrace' | 'tabQuiz';
}> = [
  {
    route: 'explore',
    emoji: '🔤',
    activeColor: Colors.coral,
    activeBorder: Colors.coralDark,
    labelKey: 'tabExplore',
  },
  {
    route: 'trace',
    emoji: '✏️',
    activeColor: Colors.mint,
    activeBorder: Colors.mintDark,
    labelKey: 'tabTrace',
  },
  {
    route: 'quiz',
    emoji: '🎮',
    activeColor: Colors.lavender,
    activeBorder: Colors.lavenderDark,
    labelKey: 'tabQuiz',
  },
];

export function TabBar({ language, activeTab, onSelectTab }: TabBarProps) {
  const strings = UI_STRINGS[language];

  return (
    <View style={styles.outer}>
      <View style={styles.container}>
        {TAB_CONFIG.map((tab) => {
          const isActive = activeTab === tab.route;
          return (
            <Pressable
              key={tab.route}
              onPress={() => {
                if (!isActive) {
                  tapHaptic();
                  onSelectTab(tab.route);
                }
              }}
              style={({ pressed }) => [
                styles.tab,
                isActive && {
                  backgroundColor: tab.activeColor,
                  borderBottomColor: tab.activeBorder,
                  borderBottomWidth: 4,
                },
                pressed && styles.tabPressed,
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.emoji, isActive && styles.emojiActive]}>
                {tab.emoji}
              </Text>
              <Text style={[styles.label, isActive && styles.labelActive]}>
                {strings[tab.labelKey]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 10,
    backgroundColor: Colors.cream,
  },
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radii.xl,
    padding: 6,
    gap: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: Radii.lg,
    borderBottomWidth: 0,
    borderBottomColor: 'transparent',
  },
  tabPressed: {
    transform: [{ scale: 0.96 }],
  },
  emoji: {
    fontSize: 22,
  },
  emojiActive: {
    fontSize: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.inkSoft,
  },
  labelActive: {
    color: Colors.surface,
  },
});
