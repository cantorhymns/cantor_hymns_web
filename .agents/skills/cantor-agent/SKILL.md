---
name: cantor-agent
description: >-
  End-to-end Coptic hymn ingestion, audio processing, lyrics fetching, marker alignment,
  and Firebase publishing agent for CantorHymns. Use this skill whenever the user asks to
  find, download, trim, fetch lyrics for, place markers on, or publish a hymn by a Coptic Cantor.
---

# CantorAgent Skill

CantorAgent automates the 6-step workflow for adding Coptic hymns to CantorHymns:

## Step 1: Multi-Source Audio Search & Download (`youtube.com`, `soundcloud.com`, `tasbeha.org`)
- Searches in both English and Arabic across one or more Cantors (`cantor-bola`, `cantor-gad`, `cantor-ibrahim`, `cantor-tharwat`, or `all`).
- Strictly filters for **pure solo hymn reference recordings**:
  - Rejects classroom/lesson lectures (`حصة`, `محاضرة`, `درس`, `مراجعة`).
  - One person chanting only (rejects choir/deacons/`خورس`/`شمامسة`/`ني أنجيلوس`/`الإكليريكية` and duets).
  - No live liturgy or concert recordings (rejects `قداس`, `حفلة`, `سهرة`, `live`).
  - No musical instruments (rejects `عود`, `ناي`, `توزيع موسيقي`, `cymbals`, etc.).
  - Uses cross-track duration fingerprinting to catch unlabeled third-party re-uploads of choir/live tracks.
- Script: [search_and_download.py](./scripts/search_and_download.py)

```bash
python3 .agents/skills/cantor-agent/scripts/search_and_download.py search \
  --hymn "Tenen" \
  --cantor "cantor-bola,cantor-gad,cantor-ibrahim,cantor-tharwat" \
  --json-out "staging/tenen_search.json"
```

---

## Step 1b: Archival Audio Preservation & Restoration Rules
- **DEFAULT PREFERENCE: Unaltered Originals**: Keep recordings in their natural state. Do **NOT** apply DSP, reverb, echo, EQ, or high-frequency lifting filters unless explicitly requested and approved by the user.
- **Cassette Remastering Constraint**: Run `--inspect-only` first to check if a track has severe high-frequency rolloff (`>= 15 dB` drop between `500 Hz` and `3500 Hz`), and **ask the user** before applying `cassette-remaster`.
- Script: [enhance_audio.py](./scripts/enhance_audio.py)

```bash
# 1. Diagnose if track is an old archival cassette recording
python3 .agents/skills/cantor-agent/scripts/enhance_audio.py \
  --input "staging/tracks/cantor-gad/cantor-gad_tenen_raw.mp3" \
  --inspect-only

# 2. Only if approved / needed for an old archival recording:
python3 .agents/skills/cantor-agent/scripts/enhance_audio.py \
  --input "staging/tracks/cantor-gad/cantor-gad_tenen_raw.mp3" \
  --output "staging/tracks/cantor-gad/cantor-gad_tenen_enhanced.mp3" \
  --preset cassette-remaster
```

---

## Step 2: Smart Audio Boundary & Preface Trimming
- Combines waveform envelope analysis ([trim_audio.py](./scripts/trim_audio.py)) with multimodal audio listening (`view_file` on extracted opening/closing clips):
  1. Run `trim_audio.py analyze` to locate exact vocal onset/offset and opening/closing pauses.
  2. **Cassette Spoken Announcement Removal**: Archival cassettes often open with spoken Arabic announcements (e.g., *"الرومي الأول: يقال بعد..."* from `0.0s` to `~3s`), followed by a silence gap before chanting starts. Identify the announcement boundary and cut it completely.
  3. **Pre-roll Rule**: Always leave **`0.5s`** of natural quiet lead-in before the initial vocal onset (e.g. if vocal onset is at `4.46s`, trim start is `3.96s`) with a smooth micro-fade (`afade=t=in:ss=0:d=0.15`).
  4. **Outro Boundary Rule**: Cut cleanly in the breath gap immediately after the final verse/cadence before any subsequent hymn/doxology begins.
  5. Run `trim_audio.py trim` to export the clean track with smooth micro-fades.
  6. **MANDATORY CBR MP3 ENCODING RULE (NO VBR / NO `-c copy`)**: Every MP3 uploaded to Firebase Storage MUST be encoded as **Constant Bitrate (CBR) `-codec:a libmp3lame -b:a 192k -ar 44100`** (which `trim_audio.py trim` does automatically). **NEVER** trim or upload raw VBR MP3s or use `ffmpeg -c copy` on MP3s—VBR Xing 8-bit seek tables cause HTML5 `<audio>` seeking to drift by `0.2s` to `15s+` relative to PCM waveform markers.

```bash
python3 .agents/skills/cantor-agent/scripts/trim_audio.py analyze \
  --input "staging/tracks/cantor-gad/cantor-gad_tenen_enhanced.mp3"

python3 .agents/skills/cantor-agent/scripts/trim_audio.py trim \
  --input "staging/tracks/cantor-gad/cantor-gad_tenen_enhanced.mp3" \
  --output "staging/tracks/cantor-gad/cantor-gad_tenen.mp3" \
  --start 0.60 --end 1252.90
```

---

## Step 3: Lyrics Fetching & Formatting (`tasbeha.org`)
- Searches `tasbeha.org/hymn_library/search?q=<query>` and parses the structured `<div class="sync-para">` DOM from `tasbeha.org/hymn_library/view/<id>`.
- Extracts **Coptic (Unicode UTF-8)**, **English**, and **Arabic** lyrics (plus Coptic phonetic transliteration in `<hymnId>_lyrics_metadata.json`), fixes known source typos (e.g. `"قدوس اببه"` -> `"قدوس الله"`), and writes stanza-aligned Markdown files matching `LyricsDisplay` in [hymn-player.tsx](../../../src/components/hymn-player.tsx):
  - `staging/lyrics/coptic/<hymnId>_coptic.md`
  - `staging/lyrics/english/<hymnId>_english.md`
  - `staging/lyrics/arabic/<hymnId>_arabic.md`
- **Crosses Rule**: Automatically strip leading crosses (`+ `) from even/alternating verses so all stanzas appear as clean text without choir markers.
- Script: [fetch_lyrics.py](./scripts/fetch_lyrics.py)

```bash
# 1. Search Tasbeha.org Hymn Library for a hymn's view_id
python3 .agents/skills/cantor-agent/scripts/fetch_lyrics.py search --query "Tenen"

# 2. Fetch and generate the 3 Markdown files
python3 .agents/skills/cantor-agent/scripts/fetch_lyrics.py fetch \
  --hymn-id "tenen" \
  --view-id 154 \
  --max-stanzas 3 --strip-parens \
  --out-dir "staging/lyrics"
```

---

## Step 4 & Step 6: Pedagogical Marker Detection & Lyrics-to-Marker Connection
- Uses `25ms` RMS envelope valley detection + Dynamic Programming ([detect_markers.py](./scripts/detect_markers.py)) to place learning markers at natural breath pauses (`~8–22s` sections, averaging `~11–14s`, matching existing CantorHymns recordings).
- Each marker is positioned in the quiet breath pause `~150–250ms` before the next vocal phrase onset so looping a section in Learn Mode leaves a natural, audible breather without clipping into the preceding note or missing the attack.
- **Marker Rules**:
  - **No `0.00` in markers array**: The audio player internally prepends `0` for Section 1 (`const marksForLooping = [0, ...sortedActiveMarks]`). For an $N$-verse hymn, markers must contain exactly $N-1$ timestamps (Marker 1 = Verse 2, Marker 2 = Verse 3, etc.).
  - **Doxologies & Melisma-less Hymns**: Markers are placed strictly on verse boundaries (no sub-verse melisma breakdowns).
  - **Recitative Stanzas & The 4th-Line Pause Trap**:
    - In Coptic doxologies and recitative hymns (e.g., Roumi, Mo'aqab), the 4th line of a stanza often has an internal breathing pause or melodic slowdown before the cadence word (e.g., Verse 1 line 4 *"ymnoumen se"* ... pause ... *"adikhostasia"*).
    - **Never guess or randomly nudge markers**: Simple RMS valley finders will pick that internal pause, placing the marker 2 to 3 seconds too early and catching the final line/word of the previous verse.
    - **Do NOT rely on Whisper for Coptic Chant**: Whisper cannot transcribe Coptic chant reliably and hallucinates/truncates Coptic words. Instead, use **Cross-Cantor Acoustic DTW + Adaptive Pause Refinement** (when a reference cantor exists) or waveform/phoneme inspection and direct audio listening (`read_file` on extracted clips).

### Critical Recitative Marker Rules (Learned from Roumi & Mo'aqab Ground Truth):
1. **The Breather Pre-Roll & Reference Replication**:
   - Never place the marker flush against the first vocal consonant or vowel attack. For brand-new standalone hymns, position it `~150–300ms` before the vocal attack in the breath silence so Learn Mode looping begins with a natural breath intake.
   - **When replicating an existing reference cantor (e.g., Cantor Tharwat)**: Match the reference cantor's onset placement directly with **no excessive pre-roll buffer** (at most a light `~50ms` breath margin if needed, never large arbitrary buffers).
   - **Safety Margin**: Always verify that the marker remains at least `~40–50ms` after the decay of the preceding note (`t_marker >= t_prev_end + 0.04s`) so trailing syllables from the prior phrase are never clipped into the beginning of the looped section.
2. **The "Mid-Stanza / 2nd-Line Pause" Trap & Strict Line-1 Anchoring**:
   - In 4-line recitative verses, the cantor frequently takes a pronounced breath after Line 1 before singing Line 2, while the transition between verses (from the previous verse into Line 1) may have little to no silence.
   - **Crucial**: Simple RMS valley finders mistakenly latch onto the pause after Line 1, placing the marker 2 to 4 seconds *after* the verse has already started, OR latch onto the pause before Stanza 4 of the preceding verse, placing the marker 2 to 3 seconds *before* the verse starts.
   - Every verse marker MUST be strictly anchored to **Line 1 of each verse** (never Stanza 2, and never Stanza 4 of the preceding verse).
3. **Mo'aqab Verse Structure Rule**:
   - In `moaqab-1` through `moaqab-9`, the 1st stanza of each verse always follows the last stanza of the verse before it, **except for the final verse**, which is always the refrain (`Ⲧⲉⲛϯⲱ̀ⲟⲩ ⲛⲉ` / *Ten-ti-o-ou ne*).
4. **The Universal "Tenti Oo Ne" (Ⲧⲉⲛϯⲱ̀ⲟⲩ ⲛⲉ) Final Verse Rule**:
   - In the final conclusion verse (`Ⲧⲉⲛϯⲱ̀ⲟⲩ ⲛⲉ ⲱ̀ ⲑⲏⲉ̀ⲧⲥⲙⲁⲙⲁⲧ: ϣⲁ ⲡⲓⲛⲓϥⲓ ⲛ̀ⲧⲉ ⲗⲉⲩⲧⲉⲟⲥ...`), the first line (*"Ten-ti-o-ou ne o-the-ets-mamat"*) lasts `~4.5–5.5 seconds`, followed by a prominent pause before *"Sha pi-nifi..."*.
   - Naive valley detectors will consistently place the marker at *"Sha pi-nifi"*—missing the entire opening line of the conclusion!
   - Always anchor the marker at the vocal onset of `Ⲧⲉⲛϯⲱ̀ⲟⲩ ⲛⲉ` (Ten-ti-o-ou ne), which is consistently located **~5 seconds earlier** than the breath pause before `Sha pi-nifi`.
5. **Breathless / Continuous Verse-to-Verse Transitions**:
   - When a cantor chants continuously from the cadence note of one verse into the first note of the next verse without taking a breath, there will be no silence valley in the RMS envelope.
   - When this happens, do not look for deep silence (which will jump into the middle of the verse). Instead, identify the melodic cadence resolution of the previous verse and place the marker at the pitch/phoneme restart of the new verse with a minimal breather margin.

### Cross-Cantor Acoustic DTW Alignment Workflow (Reference-Based)
When aligning a target cantor (e.g., Cantor Ibrahim Ayad) against an existing reference cantor (e.g., Cantor Tharwat in `src/data/recordings.json`):
1. **DTW Coarse Mapping (`scripts/dtw_align_ibrahim.py`)**:
   - Resample to `16 kHz`, `20 ms` hop, compute CMVN-normalized MFCCs `1..19`, and run Sakoe-Chiba band DTW from the reference cantor to the target cantor to map every reference marker to a candidate timestamp.
2. **Adaptive Pause Refinement (`scripts/anchor_refine_ibrahim.py`)**:
   - Archival cassette recordings often have elevated noise floors (e.g. around `-38 dB`), which break fixed dB silence thresholds.
   - Use an adaptive threshold (`np.percentile(db, 85) - 12.0`) and monotonic DP pause matching around the DTW candidate to snap cleanly to the Line-1 onset without drifting onto Stanza 2 or Stanza 4 of the previous verse.
3. **Independent Verification**:
   - Cross-check with a second feature/direction pass (`scripts/variant_dtw_check.py`: 40-band log-mel + delta, forward & reverse DTW) and structural/repeat checks (`scripts/independent_checks.py`, `scripts/moaqab_repeat_check.py`) before finalizing and publishing.
  - **Inline Storage First**: Markers (`markers: number[]`) and Lyrics Mappings (`lyricsMapping: number[]`) are stored directly on the recording document in Cloud Firestore and embedded inline in `catalog.json`.
  - **`.txt` files are transient local staging inputs ONLY, never a stored reference**: `staging/markers/**/*_markers.txt` and `*_lyrics_markers.txt` exist only long enough for `publish-hymn.ts` / `update-markers.ts` to parse them into the inline `markers` / `lyricsMapping` arrays. Do NOT upload them to Firebase Storage, do NOT write a `markersUrl` / `lyricsMappingUrl` field on a recording doc, and do NOT add a fetch-from-Storage fallback for new code paths. The same rule applies to genre `content`: it is an inline string on the genre doc; do not write or read a `contentUrl` / `genres/content/*_content.txt` mirror in Storage.
  - **`lyrics_markers.txt` Format**: A newline-separated list of integers (`0\n1\n2...`). Each line $i$ maps Verse $i$ (1-based) to its section index (`0` for track start, `1` for Marker 1, `2` for Marker 2, etc.).
  - **Dynamic Learn Mode**: The green indicator dot, playback controls, and section looping activate automatically based on the presence of markers (`markers.length > 0`).
  - **User Marker Feedback Terminology**:
    - *"Started earlier"*: The section started **earlier than intended** (meaning trailing syllables / previous verse audio are heard before this section) $\rightarrow$ **DELAY the marker** (increase timestamp).
    - *"Started later"*: The section started **later than intended** (meaning the first syllable / onset was cut off or late) $\rightarrow$ **ADVANCE the marker** (decrease timestamp).
- Supports `--anchor-times` (verified via `top-pauses` + audio listening with `view_file`) so stanza boundaries have exact markers and automatically generates `<cantorId>_<hymnId>_lyrics_markers.txt` (Step 6, mapping each stanza to `0` or its 1-based marker index).

```bash
# 1. Inspect deepest breath pauses around stanza transitions
python3 .agents/skills/cantor-agent/scripts/detect_markers.py top-pauses \
  --input "staging/tracks/cantor-gad/cantor-gad_tenen.mp3" \
  --start 530 --end 720 --limit 15

# 2. Generate _markers.txt (Step 4) and _lyrics_markers.txt (Step 6)
python3 .agents/skills/cantor-agent/scripts/detect_markers.py generate \
  --input "staging/tracks/cantor-gad/cantor-gad_tenen.mp3" \
  --output-markers "staging/markers/cantor-gad/cantor-gad_tenen_markers.txt" \
  --output-lyrics-markers "staging/markers/cantor-gad/cantor-gad_tenen_lyrics_markers.txt" \
  --anchor-times "562.275,1173.225" \
  --min-gap 8.0 --target-gap 14.5 --max-gap 26.0
```

---

## Step 5: Cloud Firestore, Storage & Static CDN Catalog Publishing

CantorAgent is responsible for maintaining all application data (lyrics, hymns, genres, recordings, and markers). The architecture uses a two-tier database system:
1. **Cloud Firestore (Live Source of Truth for Admin Portal & Waveform Studio)**:
   - Queried directly by the Admin Portal at `/admin/seasons`, `/admin/hymns`, `/admin/markers`, and `/admin/cantors`.
   - Every hymn (`hymns/{hymnId}`), recording (`recordings/{cantorId}_{hymnId}`), and season (`genres/{genreId}`) must exist in Firestore so admins can view, edit, and rank them.
   - **CRITICAL - ZERO SPLIT-BRAIN RULE**: When updating markers, lyrics, or metadata, you MUST ALWAYS update Cloud Firestore (`recordings/{recordingId}`). NEVER update only local JSON files (`recordings.json`) and Storage! If Cloud Firestore is bypassed, Waveform Studio will still load stale markers from Firestore, creating severe data inconsistencies between the player and Waveform Studio.
   - Always authenticate writes using `signInAnonymously(auth)` from Firebase Auth.
2. **Static Edge CDN (`data/catalog.json` in Firebase Storage)**:
   - High-performance, zero-latency CDN edge cache serving both Web and Mobile apps.
   - All hymns, recordings, markers, and inlined lyrics are bundled together for instant offline/online playback.
3. **4-Way Local Directory Mirroring**:
   - Any data update must always sync across all 4 locations:
     - `src/data/` (Web source & components)
     - `data/` (Backend scripts source)
     - `public/data/` (Web static asset serving)
     - `../cantor_hymns_mobile/src/data/` (Mobile app offline bundle)

---

### Standard Data Update Operations

#### 1. Ingesting & Publishing a New Hymn & Recording
Use the unified publishing script [`publish-hymn.ts`](../../../src/scripts/publish-hymn.ts):
```bash
npx tsx src/scripts/publish-hymn.ts \
  --hymn-id "tenen" \
  --name "Tenen" \
  --genres "kiahk" \
  --subgenre "Midnight Praises" \
  --cantor "cantor-gad" \
  --audio-file "staging/tracks/cantor-gad/cantor-gad_tenen.mp3" \
  --audio-length 1252.3 \
  --markers-file "staging/markers/cantor-gad/cantor-gad_tenen_markers.txt" \
  --lyrics-mapping-file "staging/markers/cantor-gad/cantor-gad_tenen_lyrics_markers.txt" \
  --mode "learn"
```
> **STRICT RULE ON DESCRIPTIONS & SCHEMA**:
> - **Never add descriptions** (neither via `--description` nor in direct Firestore scripts) unless the user explicitly provides the exact description text. Always leave `description: ""` by default.
> - **Always use canonical `genreId: string[]`** on Firestore hymn documents (never `genres` or `genreIds`).
*This script automatically:*
- Uploads audio track and marker text files to Firebase Storage.
- Reads and inlines lyrics from `staging/lyrics/{coptic,english,arabic}/<hymnId>_*.md`.
- Inlines `markers: number[]` and `lyricsMapping: number[]` directly into the recording.
- Inserts `<hymnId>` under the specified `subGenre:<Name>` in `genre.content` (Zero "Other" Hymns Rule).
- Updates documents in Cloud Firestore (`hymns`, `recordings`, `genres`).
- Syncs `hymns.json`, `recordings.json`, `genres.json`, and `catalog.json` across all 4 directories.
- Pushes the live `catalog.json` to Firebase Storage CDN.

#### 2. Updating Lyrics for an Existing Hymn
Use [`update-lyrics.ts`](../../../src/scripts/update-lyrics.ts) whenever correcting or re-fetching lyrics:
```bash
npx tsx src/scripts/update-lyrics.ts \
  --hymn-id "tenen" \
  --coptic-file "staging/lyrics/coptic/tenen_coptic.md" \
  --english-file "staging/lyrics/english/tenen_english.md" \
  --arabic-file "staging/lyrics/arabic/tenen_arabic.md"
```
*Updates Firestore, updates `hymns.json`, rebuilds `catalog.json`, syncs all 4 directories, and deploys to CDN.*

#### 3. Updating Learning Markers or Lyrics Mapping
Use [`update-markers.ts`](../../../src/scripts/update-markers.ts) whenever nudging timestamps or adjusting verse mappings:
```bash
npx tsx src/scripts/update-markers.ts \
  --cantor "cantor-gad" \
  --hymn-id "tenen" \
  --markers-file "staging/markers/cantor-gad/cantor-gad_tenen_markers.txt" \
  --lyrics-mapping-file "staging/markers/cantor-gad/cantor-gad_tenen_lyrics_markers.txt"
```
*Updates Firestore, updates `recordings.json`, rebuilds `catalog.json`, syncs all 4 directories, and deploys to CDN.*

#### 4. Managing Liturgical Subgenres & Season Organization
- **Where Subgenres Live**: Subgenres do NOT have their own database collection. They are defined inside the `content` field of `genres/{genreId}` in Cloud Firestore as a formatted text block:
  ```
  subGenre:Liturgy
  psalm-150-kiahk
  je-efesmaroout-kiahk-weekdays
  subGenre:Vespers
  ...
  ```
- **Updating a Subgenre**:
  Whenever moving a hymn between subgenres or renaming/deleting a subgenre:
  1. Use `setHymnSubgenre` from `src/lib/subgenre-utils.ts` to calculate the updated content string.
  2. Write the updated `content` directly to Cloud Firestore `genres/{genreId}`:
     ```ts
     await updateDoc(doc(db, 'genres', genreId), { content: newContent, updatedAt: serverTimestamp() });
     ```
  3. Write `subGenreId: { [genreId]: subgenreName }` to `hymns/{hymnId}` in Cloud Firestore.
  4. Export to local JSON files (`genres.json`, `hymns.json`) across all 4 directories and deploy `catalog.json` to CDN.
  5. **STRICT PROHIBITION**: NEVER edit local `genres.json` without updating Cloud Firestore `genres/{genreId}.content`! The Admin Portal (`/admin/seasons`) reads directly from Firestore; bypassing Firestore causes instant split-brain.

#### 5. Manually Compiling & Pushing the Edge CDN Snapshot
To re-push the live catalog snapshot to Firebase Storage CDN at any time:
```bash
npm run catalog:push
```

---

### Critical Data Integrity Rules

1. **Mandatory Firestore Write for ALL Entities (Zero Split-Brain)**:
   - When creating or modifying a hymn, genre, cantor, or recording: writes to **Cloud Firestore are NON-OPTIONAL AND MANDATORY FIRST-CLASS STEPS**.
   - NEVER write only to local JSON files (`src/data/hymns.json`) or upload a manual `catalog.json` to Storage!
   - The Admin Portal (`/admin/hymns`, `/admin/markers`, `/admin/seasons`) and the "Publish to CDN" button compile **directly from Cloud Firestore**. If an entity is not in Firestore, it does not exist in the database, and the next CDN publish will overwrite it!
   - Every script must follow:
     - `hymns/{hymnId}`: Must be written to Firestore with `id`, `name`, `genreId` (**CRITICAL: `genreId` MUST ALWAYS be a `string[]` array, e.g. `['kiahk']`, NEVER a plain string `'kiahk'`, or the web app will crash with `(t.genreId || []).map is not a function`!**), `subGenreId` (object `Record<string, string>`, e.g. `{ kiahk: 'Liturgy' }`), `lyrics` (`coptic`, `english`, `arabic`), etc.
     - `genres/{genreId}`: Must be written to Firestore with updated `content` string containing `subGenre:<Name>` and the new hymn IDs.
     - `cantors/{cantorId}`: Must be written to Firestore with `cantorCloudActive: true`.
     - `recordings/{recordingId}`: Must be written to Firestore with `markers`, `lyricsMapping`, etc.
   - Always authenticate writes using `signInAnonymously(auth)` from Firebase Auth.

2. **Never Read Stale Static Disk JSON When Publishing to CDN**:
   - Any script that compiles or publishes `catalog.json` must query live Cloud Firestore directly or call `exportFirestore()` from `src/scripts/export-firestore-to-json.ts` before pushing to Firebase Storage CDN (`data/catalog.json`).
   - Never build `catalog.json` from `fs.readFileSync('src/data/recordings.json')`, as local files on disk may lag behind live cloud edits made by admins in Cantor Studio.

3. **Verification Before Declaring Complete**:
   - Before telling the user that a hymn, cantor, or section is "currently available on the website", you MUST physically verify:
     1. The documents exist in Cloud Firestore (`getDoc(doc(db, 'hymns', id))`, etc.).
     2. The `genres/<genreId>` document in Firestore contains the hymn under `subGenre:<Name>`.
     3. The client queries (`useHymns(genreId)`) actually return the hymn.
     4. Note: Hymns with text/lyrics whose audio tracks are pending are fully supported and display in their liturgical subgenre with a `"No recordings"` badge.

3. **Zero "Other" Hymns Rule**:
   - Every hymn assigned to a `genreId` MUST be explicitly listed under that genre's `content` string under a `subGenre:<Subgenre Name>` heading.
   - Never leave hymns unassigned in `genres.json` or `catalog.json`; unassigned hymns will drop into "Other Hymns".

4. **Preserve Liturgical Season Ranks (Kiahk is #1)**:
   - All `genres.json` files have explicit `rank` values:
     - `#1: Kiahk`
     - `#2: Nativity`
     - `#3: Lent`
     - `#4: Lazarus Saturday`
     - `#5: Holy Week`
     - `#6: Resurrection`
     - `#7: Apostles' Fast`
   - **Never overwrite `rank` with `undefined` or default to 99**. When sorting genres, sort strictly by `(a.rank ?? 99) - (b.rank ?? 99)`. Never sort genres alphabetically with `localeCompare` without rank checks, as that will improperly push "Apostles' Fast" to the top.

5. **Naming, Sequential Verses & Strict No-Fabricated-Descriptions Rule**:
   - For sequential liturgical series (e.g., Roumi 1–9, Mo'aqab 1–9): Titles must remain clean and strictly numbered (`"Roumi 1"`, `"Mo'aqab 1"`). Do not append lyrics or Arabic names to the title.
   - **NEVER auto-generate, invent, or populate `description` for any season, cantor, or hymn**. Descriptions must strictly be left empty (`""`) unless the user explicitly provides the exact description text to use.

6. **Preserve Other Seasons & Hymns**:
   - Never replace or truncate `genres.json` or `catalog.json` with a single-season object. Any script modifying data must merge into the complete 7-season, 70-hymn library.

7. **Browser Cache Invalidation & Typecheck**:
   - When deploying structural catalog changes, new subgenres, or updated markers, bump `STORAGE_CACHE_KEY` in `src/lib/services/catalog.ts` (e.g. `v12` -> `v13`) so clients' browser `localStorage` does not serve stale cached data, and run `npm run typecheck` to verify zero TypeScript errors.



