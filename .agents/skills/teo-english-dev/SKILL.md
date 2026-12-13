---
name: teo-english-dev
description: >-
  Guides development of the TeoEnglish spaced-repetition English vocabulary PWA.
  Use this skill when building, modifying, or reviewing any module of TeoEnglish
  (folders, vocabulary forms with mandatory image/example/IPA, 3-stage review flow,
  SM-2 SRS scheduling, Supabase/IndexedDB storage, or PWA setup).
---

# TeoEnglish Development Skill

Use this skill to implement and maintain **TeoEnglish** consistently with the project blueprint.

## Source of Truth

Always check these files before implementing or changing features:
- Product requirements: `PROJECT_IDEA.md`
- Module breakdown & checklist: `MODULES.md`

## Non-Negotiable Product Rules

1. **PWA First (No MacBook / No App Store):**
   - Built with React (Vite) + Tailwind CSS + `vite-plugin-pwa`.
   - Must work smoothly on iPhone Safari (*Add to Home Screen*) and desktop browsers (mobile-first responsive layout).
2. **Folder-Based Organization:**
   - Every word belongs to a folder (`folders` → `words`).
   - Each folder displays total words, mastered count, and a badge for words due today.
   - Support studying a single folder or all due words combined.
3. **Word Fields (Required vs Optional):**
   - Required fields:
     1. English term (`term`)
     2. Vietnamese meaning (`meaning`)
     3. Example sentence (`example`) — auto-suggested or user-written, highlighting the target word
   - Optional fields (stored as `null` if omitted, never render broken UI):
     4. IPA transcription (`ipa`) — auto-fetched via Free Dictionary API (editable)
     5. Illustration image (`image_url`) — quick search via Pixabay/Wikimedia, upload/paste, or URL (compress before saving)
4. **Strict Per-Word 3-Stage Review Flow + Fixed-Ladder SRS + Practice Mode:**
   - Users **cannot** choose or skip individual study stages.
   - Each word strictly completes all 3 stages sequentially before moving to the next word:
     1. **Flashcard** (front: term + IPA + audio, optional image + cloze example mode; back: full details)
     2. **Listening** (play US/UK audio, identify meaning without seeing the word first)
     3. **Typing / Dictation** (hear audio + optional hints, type exact spelling with character-level feedback, auto-advances after ~1s once typed accurately)
   - **No manual 4-button difficulty rating:** All words follow the fixed schedule **`1 → 2 → 4 → 7 → 15 → 30 days`** (`mastered` at 30 days). Clean completion advances to the next milestone automatically; any mistake or answer reveal requeues the word at the end of the session.
   - **Practice Mode (`?mode=practice` & optional `&wordId=`):** Allows reviewing a single word or an entire folder at any time without modifying SRS progress or `review_logs`.
5. **Storage Abstraction:**
   - Keep database/storage calls isolated in `src/core/storage/` so Supabase (Cloud + Storage) and IndexedDB (Offline) stay cleanly decoupled from UI components.

## Implementation Workflow

1. Pick the next unchecked module in `MODULES.md` (follow dependency order `M1` → `M8`).
2. Keep code organized under `src/core/` (SRS, storage) and `src/modules/` (`dashboard`, `folders`, `words`, `study`).
3. Keep SRS scheduling logic pure and unit-testable inside `src/core/srs/`.
4. After completing a module:
   - Run the build (`npm run build`) and any unit tests to confirm zero TypeScript/build errors.
   - Verify mobile viewport usability (touch targets, no horizontal overflow).
   - Update the checklist in `MODULES.md` to mark completed items.

## Git Workflow

- Only commit and push when the user explicitly asks to push code (e.g., "push code").
- When asked to push code:
  1. Check `git status` and review changes so no sensitive files (e.g., `.env`) are included.
  2. Stage the relevant changes (`git add`).
  3. Commit with a clear, concise commit message summarizing the changes (`git commit -m "..."`).
  4. Push to the remote branch (`git push`).
