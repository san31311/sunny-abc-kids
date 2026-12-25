import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { UI_STRINGS } from '../data/alphabet';
import { tapHaptic } from '../services/haptics';
import { Colors, Radii } from '../theme/colors';
import { Language, LetterItem } from '../types';

interface ExploreScreenProps {
  language: Language;
  letters: LetterItem[];
  exploredIds: string[];
  onSelectLetter: (letter: LetterItem) => void;
}

export function ExploreScreen({
  language,
  letters,
  exploredIds,
  onSelectLetter,
}: ExploreScreenProps) {
  const strings = UI_STRINGS[language];
  const { width } = useWindowDimensions();

  // Giant tap targets for toddlers: 3 columns on phones, 4 on wide tablets
  const numColumns = width >= 680 ? 4 : 3;
  const horizontalPadding = 14;
  const gap = 12;
  const tileSize = Math.floor(
    (width - horizontalPadding * 2 - gap * (numColumns - 1)) / numColumns
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>{strings.exploreSubtitle}</Text>
      </View>

      <FlatList
        key={`grid-${language}-${numColumns}`}
        data={letters}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        columnWrapperStyle={{
          gap,
          marginBottom: gap,
          flexDirection: language === 'ar' ? 'row-reverse' : 'row',
        }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isExplored = exploredIds.includes(item.id);
          return (
            <Pressable
              onPress={() => {
                tapHaptic();
                onSelectLetter(item);
              }}
              style={({ pressed }) => [
                styles.tile,
                {
                  width: tileSize,
                  minHeight: Math.max(118, Math.min(148, tileSize * 1.1)),
                  backgroundColor: item.tint,
                  borderColor: item.color,
                  borderBottomColor: item.color,
                },
                pressed && styles.tilePressed,
              ]}
              accessibilityLabel={`${item.display} ${item.word}`}
            >
              {isExplored && (
                <View style={[styles.starBadge, { backgroundColor: Colors.sunshine }]}>
                  <Text style={styles.starBadgeText}>★</Text>
                </View>
              )}

              <Text style={[styles.tileLetter, { color: item.color }]}>
                {item.display}
              </Text>
              <Text style={styles.tileEmoji}>{item.emoji}</Text>
              <Text style={styles.tileWord} numberOfLines={1}>
                {item.word}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 10,
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.inkSoft,
    textAlign: 'center',
  },
  listContent: {
    paddingTop: 2,
    paddingBottom: 20,
  },
  tile: {
    borderRadius: Radii.lg,
    borderWidth: 2.5,
    borderBottomWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
  },
  tilePressed: {
    transform: [{ scale: 0.94 }],
  },
  starBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.surface,
  },
  starBadgeText: {
    fontSize: 13,
    color: Colors.ink,
    fontWeight: '900',
  },
  tileLetter: {
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 42,
  },
  tileEmoji: {
    fontSize: 28,
    marginVertical: 2,
  },
  tileWord: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.ink,
    marginTop: 2,
  },
});
