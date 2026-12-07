# Update Destination Kheewar

This update uses separate 3D-rendered scene artwork for each destination rather than the previous generic CSS interiors. All destinations now share the movement, avatar pose, seat, note, object-hotspot, chat, and voice interaction pattern introduced in Study Hall.

- Home, Perpustakaan, Café, Lounge, Plaza, Souq, Garden, and Study Hall each use their own image asset under `public/images/`.
- Avatar arrow/WASD movement, front/side/back orientation, walking animation, sitting, and standing are available throughout the destinations.
- Seat occupancy and avatar positions/facing are published with Supabase Presence for each destination channel.
- Personal paper notes can be opened in every destination and are saved locally per destination/profile.
- Study Hall keeps its shared chalkboard, including write and erase actions, using the existing Supabase Broadcast event.
- Vocabulary hotspots, room members, chat, and voice calls remain destination-specific.

The backgrounds are static 3D-rendered art, and the customizable avatars remain vector/chibi characters with CSS 2.5D poses. They are not full rigged 3D character models yet.

See `UPDATE-3D-DESTINATIONS.md` for the full change list, Supabase notes, and deployment instructions.
## Seat interaction refinement
- Seat markers now show only a chair icon; the repeated “Duduk” labels are removed.
- Selecting a chair still moves the avatar to that seat, switches to the seated pose, and keeps the option to stand up.
- The bottom scene control now says “Pilih kursi” when the avatar is standing.
