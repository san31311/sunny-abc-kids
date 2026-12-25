# Sunny ABC • حروفي

A cheerful, bilingual **English (A–Z) & Arabic (أ–ي)** alphabet learning app built with **React Native (Expo)** for toddlers (ages 2–4).

## Features
- **Instant Bilingual Toggle (`EN / ع`)**: Switch between English and Arabic without restarting the app.
- **Explore Alphabet Cards**: Giant tap-friendly letter grid with uppercase + lowercase English (`Aa`), isolated Arabic letters (`أ`–`ي`), emoji illustrations, words, and offline Text-to-Speech (`expo-speech`).
- **Arabic Vowel Preview**: Tap **Fatha (`ـَ`)**, **Kasra (`ـِ`)**, and **Damma (`ـُ`)** buttons on every Arabic letter card to hear the short vowel sounds.
- **Finger Tracing Canvas**: Wide, forgiving SVG drawing brush over a dashed letter guide with color swatches, undo, clear, and celebratory feedback.
- **"Find the Letter" Sound Quiz**: Audio-first mini-game with 4 large colorful cards, streak badge, and gentle positive reinforcement.
- **Toddler-Safe Parent Settings**: Hold the gear button (`⚙️`) to toggle sound, slower toddler speech rate, view EN/AR progress, or reset progress (persisted locally via `AsyncStorage`).

## Getting Started

```bash
cd alphabet-kids-app
npm install
npx expo start
```

- Scan the QR code with **Expo Go** on Android or iOS
- Or press `a` for Android emulator / `i` for iOS simulator

## Standalone HTML Version (No Install Needed)

A single-file HTML version is included at [`docs/index.html`](docs/index.html). You can open it directly in any browser or enable **GitHub Pages** (`Settings → Pages → Branch: main, Folder: /docs`) to host it at a shareable URL for phones and tablets.

