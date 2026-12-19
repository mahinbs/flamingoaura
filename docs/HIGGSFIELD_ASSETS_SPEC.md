# Higgsfield AI Asset Generation Prompts & Export Specifications

> **Environment Note:** Direct Higgsfield AI account access / CLI is not available in this development environment. No Higgsfield-generated video URLs or external media have been fabricated. The live website uses an interactive articulated **Three.js / React Three Fiber** 3D robot (`src/app/components/hero/FlamingoRobotStage.jsx`) paired with a locally rendered WebGL/reduced-motion fallback poster (`src/assets/images/hero-robot-fallback.png`). Use the exact prompts and export settings below in Higgsfield AI when generating optional cinematic motion overlays or background reels.

---

## Brand & Character Consistency Reference

- **Character**: Friendly white humanoid AI robot (rounded white helmet-shaped head, glossy white ceramic outer shell, dark grey anodized mechanical joints, curved black OLED visor face display, bright cyan optical-ring eyes `#63BCCB`, rounded side ear modules, compact humanoid torso, small articulated mechanical hands with naturally raised waving hand).
- **Palette**: Deep Black `#050505`, Deep Navy `#090D18`, Flamingo Pink `#E91E72`, Teal `#2498A7`, Brand Cyan `#63BCCB`.
- **Rules**: Keep negative space on the left two-thirds for hero typography. No text, no logos, no watermarks, no abrupt camera cuts, no extra robots.

---

## ASSET 1 — Hero Robot Visual (16:9 Keyframe)

- **Aspect Ratio**: `16:9` (`3840x2160` master, export `1920x1080` WebP/PNG)
- **Composition**: Robot positioned cleanly on the RIGHT third; deep black/navy negative space on the LEFT two-thirds; full head, eyes, torso, and waving hand completely uncropped.
- **Prompt**:
  > Ultra-clean cinematic 3D studio product render in 16:9 widescreen, deep black #050505 and dark navy #090D18 high-tech studio backdrop. On the right third of the frame, a single friendly compact humanoid AI robot with a rounded white helmet-shaped head, glossy white ceramic outer armor, dark grey mechanical joints, curved black OLED face display, bright glowing cyan #63BCCB concentric optical eyes, rounded side ear modules, and small mechanical hands with the right hand raised in a gentle friendly wave. Behind the robot, a crisp minimalist circular light halo split between Flamingo Pink #E91E72 and Brand Cyan #63BCCB casting refined rim reflections on the white ceramic shell. Generous dark negative space on the left two-thirds. Physically based studio lighting, soft floor contact shadow, 50mm anamorphic lens, zero text, zero logos, zero watermarks.

---

## ASSET 2 — Robot Idle Motion (Seamless Loop)

- **Target Path (when exported)**: `public/assets/video/robot-idle.mp4` (+ `.webm`)
- **Duration / FPS**: `6s` seamless loop, `30fps` (or `60fps` master), `1920x1080` H.264 / VP9, `< 3.5 MB` target with `-movflags +faststart`, muted.
- **Motion Prompt**:
  > Seamless looping cinematic motion from Asset 1 keyframe. The friendly white ceramic robot gently floats upward and downward in a calm breathing rhythm, blinks its glowing cyan optical eyes naturally twice during the loop, performs subtle micro head tilts, and smoothly waves its raised mechanical right hand in a restrained welcoming gesture. Studio camera remains locked with a microscopic 1% dolly breathe. Pink #E91E72 and cyan #63BCCB halo rim lights shimmer softly across the glossy ceramic body. No camera cuts, no hand distortion, no text.

---

## ASSET 3 — Cinematic Background Motion (Storyboard Shot 01 + 07 + 11)

- **Target Path (when exported)**: `public/assets/video/hero-ambient-bg.mp4` (+ `.webm`)
- **Duration / FPS**: `8s` seamless loop, `30fps`, `1920x1080`, ultra-lightweight `< 2.5 MB` (CRF 28–30), muted.
- **Prompt**:
  > Minimalist futuristic dark navy #090D18 and deep black #050505 digital laboratory environment, seamless 8-second loop. Subtle slow-moving Flamingo Pink #E91E72 and Teal #2498A7 volumetric light trails curving softly behind a faint atmospheric horizon on the right side, sparse microscopic cyan #63BCCB dust motes drifting slowly upward, soft obsidian floor reflection. Calm, restrained, executive tech aesthetic, dark empty left side for typography legibility. No characters, no text, no abrupt flashes.

---

## ASSET 4 — Hero Transition Sequence (Storyboard Shots 01–04 & 11)

- **Target Path (when exported)**: `public/assets/video/hero-reveal-transition.mp4` (+ `.webm`)
- **Duration / FPS**: `4s` non-looping entrance transition, `30fps`, `1920x1080`, `< 2.8 MB`, muted.
- **Prompt**:
  > Four-second continuous cinematic product reveal on a dark #050505 studio stage. Starts in deep shadow with an overhead cyan #63BCCB circular light ring powering on; subtle Flamingo Pink #E91E72 and Teal #2498A7 rim lights sweep across the right side revealing the friendly white ceramic robot. Its curved black visor powers up as bright cyan optical eyes illuminate and focus forward, and a circular pink-and-cyan halo settles behind the robot while its right hand rises into a gentle welcoming pose. Smooth continuous shot, zero cuts, dark negative space maintained on the left, no text or HUD overlays.
