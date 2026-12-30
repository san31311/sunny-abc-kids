"""Generate realistic offline neural MP3 voice clips for Sunny ABC • حروفي.

Uses Microsoft Edge Neural TTS (`edge-tts`) — free, no API key required:
  - English (US): en-US-AriaNeural (warm, friendly teacher voice)
  - Arabic (Saudi Arabia): ar-SA-ZariyahNeural (warm Saudi Arabic female voice)

Outputs identical MP3s into:
  - assets/audio/<clip_id>.mp3  (for React Native / Expo app)
  - docs/audio/<clip_id>.mp3    (for standalone HTML / GitHub Pages app)
"""

import asyncio
import os
import shutil
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
EXPO_AUDIO_DIR = ROOT / "assets" / "audio"
WEB_AUDIO_DIR = ROOT / "docs" / "audio"

VOICE_EN = os.environ.get("VOICE_EN", "en-US-AriaNeural")
VOICE_AR = os.environ.get("VOICE_AR", "ar-SA-ZariyahNeural")
RATE_EN = os.environ.get("RATE_EN", "-10%")
RATE_AR = os.environ.get("RATE_AR", "-10%")

EN_ITEMS = [
    ("A", "Apple"), ("B", "Ball"), ("C", "Cat"), ("D", "Duck"),
    ("E", "Elephant"), ("F", "Fish"), ("G", "Grapes"), ("H", "House"),
    ("I", "Ice Cream"), ("J", "Juice"), ("K", "Kite"), ("L", "Lion"),
    ("M", "Moon"), ("N", "Nest"), ("O", "Orange"), ("P", "Penguin"),
    ("Q", "Queen"), ("R", "Rainbow"), ("S", "Sun"), ("T", "Turtle"),
    ("U", "Umbrella"), ("V", "Violin"), ("W", "Whale"), ("X", "Xylophone"),
    ("Y", "Yo-yo"), ("Z", "Zebra"),
]

AR_ITEMS = [
    ("أَلِف", "أَسَد", "أَ", "إِ", "أُ"),
    ("بَاء", "بَطَّة", "بَ", "بِ", "بُ"),
    ("تَاء", "تُفَّاح", "تَ", "تِ", "تُ"),
    ("ثَاء", "ثَعْلَب", "ثَ", "ثِ", "ثُ"),
    ("جِيم", "جَمَل", "جَ", "جِ", "جُ"),
    ("حَاء", "حُوت", "حَ", "حِ", "حُ"),
    ("خَاء", "خَرُوف", "خَ", "خِ", "خُ"),
    ("دَال", "دُبّ", "دَ", "دِ", "دُ"),
    ("ذَال", "ذُرَة", "ذَ", "ذِ", "ذُ"),
    ("رَاء", "رُمَّان", "رَ", "رِ", "رُ"),
    ("زَاي", "زَرَافَة", "زَ", "زِ", "زُ"),
    ("سِين", "سَمَكَة", "سَ", "سِ", "سُ"),
    ("شِين", "شَمْس", "شَ", "شِ", "شُ"),
    ("صَاد", "صَقْر", "صَ", "صِ", "صُ"),
    ("ضَاد", "ضِفْدَع", "ضَ", "ضِ", "ضُ"),
    ("طَاء", "طَائِر", "طَ", "طِ", "طُ"),
    ("ظَاء", "ظَرْف", "ظَ", "ظِ", "ظُ"),
    ("عَيْن", "عِنَب", "عَ", "عِ", "عُ"),
    ("غَيْن", "غَزَال", "غَ", "غِ", "غُ"),
    ("فَاء", "فِيل", "فَ", "فِ", "فُ"),
    ("قَاف", "قَمَر", "قَ", "قِ", "قُ"),
    ("كَاف", "كُرَة", "كَ", "كِ", "كُ"),
    ("لَام", "لَيْمُون", "لَ", "لِ", "لُ"),
    ("مِيم", "مَوْز", "مَ", "مِ", "مُ"),
    ("نُون", "نَجْمَة", "نَ", "نِ", "نُ"),
    ("هَاء", "هِلَال", "هَ", "هِ", "هُ"),
    ("وَاو", "وَرْدَة", "وَ", "وِ", "وُ"),
    ("يَاء", "يَد", "يَ", "يِ", "يُ"),
]


def build_jobs():
    jobs = []
    # English
    for char, word in EN_ITEMS:
        key = char.lower()
        jobs.append((f"en_letter_{key}", char, VOICE_EN, RATE_EN))
        jobs.append((f"en_word_{key}", f"{char}! {word}", VOICE_EN, RATE_EN))

    # Arabic
    for idx, (name, word, fatha, kasra, damma) in enumerate(AR_ITEMS):
        pad = f"{idx:02d}"
        jobs.append((f"ar_letter_{pad}", name, VOICE_AR, RATE_AR))
        jobs.append((f"ar_word_{pad}", f"{name}، {word}", VOICE_AR, RATE_AR))
        jobs.append((f"ar_vowel_{pad}_fatha", fatha, VOICE_AR, "-15%"))
        jobs.append((f"ar_vowel_{pad}_kasra", kasra, VOICE_AR, "-15%"))
        jobs.append((f"ar_vowel_{pad}_damma", damma, VOICE_AR, "-15%"))

    # UI & praise phrases
    jobs.extend([
        ("en_quiz_find", "Find the letter", VOICE_EN, RATE_EN),
        ("en_quiz_right", "Awesome! That is", VOICE_EN, RATE_EN),
        ("en_quiz_try", "Almost! Try again!", VOICE_EN, RATE_EN),
        ("en_trace_praise", "Great job! You traced", VOICE_EN, RATE_EN),
        ("ar_quiz_find", "أين حرف", VOICE_AR, RATE_AR),
        ("ar_quiz_right", "ممتاز! هذا حرف", VOICE_AR, RATE_AR),
        ("ar_quiz_try", "حاول مرة أخرى!", VOICE_AR, RATE_AR),
        ("ar_trace_praise", "رائع! رسمت حرف", VOICE_AR, RATE_AR),
    ])
    return jobs


async def synth_one(sem: asyncio.Semaphore, clip_id: str, text: str, voice: str, rate: str):
    out_path = EXPO_AUDIO_DIR / f"{clip_id}.mp3"
    web_path = WEB_AUDIO_DIR / f"{clip_id}.mp3"
    if out_path.exists() and out_path.stat().st_size > 200:
        if not web_path.exists():
            shutil.copy2(out_path, web_path)
        return clip_id, "skipped"

    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
                await comm.save(str(out_path))
                shutil.copy2(out_path, web_path)
                return clip_id, "ok"
            except Exception as exc:
                if attempt == 2:
                    raise RuntimeError(f"Failed {clip_id} ({text}): {exc}") from exc
                await asyncio.sleep(1.5 * (attempt + 1))


async def main():
    EXPO_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    WEB_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    jobs = build_jobs()
    sem = asyncio.Semaphore(5)
    print(f"Generating {len(jobs)} neural MP3 clips (EN: {VOICE_EN}, AR: {VOICE_AR})...")
    results = await asyncio.gather(*(synth_one(sem, *job) for job in jobs))
    ok = sum(1 for _, s in results if s == "ok")
    skipped = sum(1 for _, s in results if s == "skipped")
    total_bytes = sum(p.stat().st_size for p in EXPO_AUDIO_DIR.glob("*.mp3"))
    print(f"Done! Created: {ok}, Skipped: {skipped}, Total size: {total_bytes / 1024 / 1024:.2f} MB")


if __name__ == "__main__":
    asyncio.run(main())
