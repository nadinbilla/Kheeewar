# Kheewar — 3D Destinations & Avatar Interaction Update

## What changed

- Replaced the generic CSS rooms with separate, sharp 3D-rendered environment images for Home, Library, Café, Lounge, Plaza, Souq, Garden, and Study Hall.
- Increased the Study Hall artwork to a 1648 × 1024 WebP export and removed CSS filters from the environment images so the scene itself is not softened.
- Added the same movement controls to every destination: arrow keys, WASD, and the on-screen directional pad.
- Added front, side, and back-facing avatar orientations. Moving left/right turns the avatar into a side view; moving up/down changes between the away-from-camera and toward-camera views.
- Added a walking bounce animation and a seated pose with a chair prop.
- Added destination-specific seats in every room. Seat occupancy is shared through Supabase Presence so another member's seat is shown as occupied.
- Added a personal paper-note editor to every destination. Notes are saved locally per destination and profile/browser.
- Kept the interactive chalkboard in Study Hall: members can write and erase the shared board. Board changes use the existing room Broadcast channel.
- Position, facing direction, walking state, and seat selection are published in Supabase Presence for all destinations. Each destination still uses its own `destination:<placeId>` private channel.
- Existing room chat, member list, voice-call signaling, and vocabulary hotspots remain in place.

## Main files

- `src/App.jsx` — destination scene, seats, avatar poses, notes, and interactions.
- `src/lib/roomRealtime.js` — initial spawn position and Presence tracking.
- `src/styles.css` — sharp environment image display, movement, side/back view, and seated pose.
- `public/images/destination-*-3d.webp` — destination environment artwork.
- `public/images/classroom-3d.webp` — higher-resolution Study Hall classroom artwork.

## How to use

- Move with the arrow keys or WASD. The on-screen arrows also work on touch devices.
- Click a chair/bench marker or press **Duduk**. Click **Berdiri** to stand again.
- Use **Kertas catatan** in any destination to write a private note.
- In Study Hall, click the chalkboard or **Papan tulis** to write. Use **Hapus papan** to clear the shared board.
- The avatar's movement, direction, and occupied seat appear to other users who are connected to the same destination.

## Supabase

No new tables or environment variables are required. The project continues to use `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, Anonymous Sign-Ins, and private Supabase Realtime channels. The existing `realtime-policies.sql` policies must allow authenticated users to read and send the Presence/Broadcast events used by `destination:%` channels.

## Important visual/technical note

The destination environments are static 3D-rendered backgrounds. The user avatars are the project's existing customizable SVG/chibi characters with CSS 2.5D rotations, rear-view overlays, walking animation, and a seated pose. They are not yet fully rigged 3D character models with skeletal animation, real 3D collision, or free camera rotation. The background is sharper and distinct per destination, but this update is still a 2.5D web scene rather than a full WebGL game engine.

## Deploy

1. Extract this ZIP.
2. Upload the contents of `Kheeewar-main` to the same GitHub repository/branch connected to Vercel.
3. Commit and push the changes.
4. Wait for Vercel's production deployment to finish.
5. Test with two different devices in the same destination: move, turn, sit, stand, and check whether both avatars show the same position and pose.

A full production build could not be run in this environment because `npm install` timed out while reaching the package registry. JSX/JavaScript syntax and all local image references were checked successfully; Vercel will still need to complete dependency installation and `vite build` during deployment.
