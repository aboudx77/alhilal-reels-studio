# AlHilal Reels Studio

A programmatic video and reels production studio built with Remotion, Motion Canvas, HyperFrames, Three.js, GSAP, and Python AI voiceover/timestamp pipelines.

---

## Tech Stack

![Remotion](https://img.shields.io/badge/Remotion-4.0-0B84F3?style=flat-square&logo=react)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)
![Three.js](https://img.shields.io/badge/Three.js-3D-000000?style=flat-square&logo=three.js)
![GSAP](https://img.shields.io/badge/GSAP-Animation-88CE02?style=flat-square)
![Python](https://img.shields.io/badge/Python-Voiceover_%26_Whisper-3776AB?style=flat-square&logo=python)

---

## Key Features

- **Programmatic Video Rendering:** Remotion Studio & CLI rendering for vertical reels (`StudioTemplate`).
- **Multi-Engine Motion:** Combines Remotion, Motion Canvas, HyperFrames, GSAP, Anime.js, and Three.js.
- **AI Voiceover & Timestamps:** Python scripts for ElevenLabs/Gemini voiceover generation and Whisper word-level timestamp extraction.
- **Automated Export Pipeline:** PowerShell render and preview scripts for fast iteration.

---

## Project Structure

```text
AlHilal-Reels-Studio/
├── assets/          # Media assets and generated renders
├── hyperframes/     # HyperFrames compositions
├── motion-canvas/   # Motion Canvas scenes
├── scripts/         # Python voiceover/Whisper & PowerShell render scripts
├── .env.example     # Required API key placeholders
└── package.json     # Studio, render, and pipeline scripts
```

---

## Installation & Running Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/aboudx77/alhilal-reels-studio.git
   cd alhilal-reels-studio
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Add your `ELEVENLABS_API_KEY` and `GEMINI_API_KEY` to `.env`.

4. **Launch Remotion Studio:**
   ```bash
   npm run studio
   ```
