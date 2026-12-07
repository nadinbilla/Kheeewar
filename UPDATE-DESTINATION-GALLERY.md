# Kheewar Destination Gallery Update

## What changed

- The post-login landing screen is now a destination gallery inspired by the supplied Kheewar 3D mockups.
- Eight destination panels are shown: Study Hall, Perpustakaan, Café, Kampus, Home, Pasar Tradisional, Lounge, and Garden.
- Each panel is a real button. Selecting it opens the existing interactive `RoomScreen` for that destination.
- The 3D world map remains available from the **Peta 3D** button and can return to the gallery using **Semua destinasi**.
- The room experience keeps the existing room-specific Arabic object hotspots, movement controls, seats, notes, Study Hall whiteboard, room chat, voice call flow, and Supabase room channel.
- The library room uses a new high-resolution warm 3D library interior image.

## Important distinction

The gallery panels use visual preview artwork to match the supplied design references. They are navigation previews, not eight simultaneously live multiplayer rooms. Live presence, avatar positions, chat, and activity are handled by the selected room after a user enters it.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

1. Extract the project ZIP.
2. Upload the contents of `Kheeewar-main` to the connected GitHub repository.
3. Commit and push the changes.
4. Check that the existing Vercel environment variables for Supabase remain configured.
5. Redeploy the project in Vercel.

No Supabase schema change is required for the gallery update itself.
