# SpeakUp — Daily Communication & Speaking Practice

SpeakUp is a local-first, privacy-respecting web app for building confident, clear, and engaging communication skills in 10 minutes a day.

## Features

- **Personalized Onboarding & Speaking Check**: Set your goal, comfort level, and daily practice time, then take a 30-second speaking check to identify focus areas (filler words, pacing, structure, listening).
- **Daily 10-Minute Plan & Streak**: Home shows your tailored plan, a **Continue** button, and your daily streak.
- **Daily 2-Minute Speaking Challenge**: Practice speaking on a random prompt with live browser speech-recognition transcript, WPM, filler-word count, audio replay/comparison, and **One Thing Done Well + One Thing to Fix** feedback.
- **Targeted Drills**: Pause instead of "um", Reading aloud, Tongue twisters, Point-Reason-Example-Point (PREP), New words, Listen & summarize (with captions), and Eye contact & posture (with an optional local camera mirror).
- **Roleplays & Speaking Games**: Job interview, small talk, saying no, resolving a conflict, plus *Explain It Without Saying It*, *30-Second Story Sprint*, and *Rephrase Politely*.
- **Lessons & Progression**: Offline-ready lessons on Listening, Clarity, Confidence, and Body Language with Beginner, Intermediate, and Advanced tiers unlocking as you earn XP.
- **Honest Metrics & Weekly Report**: Charts for practice minutes and WPM, plus interactive self-check lists for qualitative skills.
- **Light & Dark Mode + Accessibility**: High-contrast Light & Dark themes, adjustable text size, keyboard navigation, captions, and Text Mode fallback whenever mic/camera/speech recognition is unavailable.
- **Local-First Privacy & Optional AI**: No logins, leaderboards, or tracking. Audio recordings are stored in your browser's **IndexedDB**. Optional AI coaching/roleplay replies use your own OpenAI or Gemini API key stored only in `localStorage` on your device. Export/import JSON backups or delete all data anytime.

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deployment

This repository deploys automatically to GitHub Pages via `.github/workflows/deploy.yml` on every push to `main`.
