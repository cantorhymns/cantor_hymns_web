# Cantor Hymns — Web

Usually opened from the workspace root `../` (see `../CLAUDE.md`). Project rules are shared with Antigravity and live in `.agents/`; that's the single source of truth:

@.agents/memory.md
@.agents/features.md

Hymn ingestion and markers: follow `.agents/skills/cantor-agent/SKILL.md`. Claude can't hear audio, so steps that say to listen mean measuring (and looking at rendered waveforms/spectrograms), then asking the user to confirm uncertain spots. Record new rules in `.agents/memory.md`, not here. Never `git push`.
