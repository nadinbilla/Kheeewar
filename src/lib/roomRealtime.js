import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim();
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

let supabaseClient;

export function isRoomRealtimeConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getSupabase() {
  if (!isRoomRealtimeConfigured()) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: { eventsPerSecond: 20 },
      },
    });
  }
  return supabaseClient;
}

export async function joinDestinationRoom({ placeId, profile, onMembers, onMessage, onSignal, onActivity }) {
  const supabase = getSupabase();
  if (!supabase) {
    return {
      connected: false,
      userId: profile.id || `local-${Math.random().toString(36).slice(2)}`,
      initialPosition: { x: 50, y: 84, facing: 'front', seatId: null, moving: false },
      reason: 'Supabase belum dikonfigurasi.',
      sendMessage: async () => false,
      sendSignal: async () => false,
      leave: async () => {},
    };
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  let user = sessionData?.session?.user;
  if (!user) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    user = data.user;
  }
  if (!user?.id) throw new Error('Identitas pengguna realtime tidak tersedia.');

  const userId = user.id;
  const spawnHash = Array.from(userId).reduce((total, char) => total + char.charCodeAt(0), 0);
  const spawnX = 34 + (spawnHash % 34);
  const spawnY = 79 + (spawnHash % 9);
  const channel = supabase.channel(`destination:${placeId}`, {
    config: {
      private: true,
      presence: { key: userId },
      broadcast: { self: false, ack: true },
    },
  });

  channel
    .on('presence', { event: 'sync' }, () => {
      const presence = channel.presenceState();
      const members = Object.values(presence)
        .flat()
        .map((entry) => ({ ...entry }))
        .filter((entry) => entry.userId);
      onMembers?.(members, userId);
    })
    .on('broadcast', { event: 'room-message' }, ({ payload }) => {
      if (payload?.userId !== userId) onMessage?.(payload);
    })
    .on('broadcast', { event: 'voice-signal' }, ({ payload }) => {
      if (payload?.from !== userId) onSignal?.(payload);
    })
    .on('broadcast', { event: 'classroom-action' }, ({ payload }) => {
      if (payload?.userId !== userId) onActivity?.(payload);
    });

  let trackedPresence = {
    userId,
    name: profile.name || 'Pengguna Kheewar',
    avatar: profile.avatar || 'akhwat',
    outfit: profile.outfit || 'rose',
    pantsColor: profile.pantsColor,
    hijabColor: profile.hijabColor,
    accessory: profile.accessory || 'none',
    accessoryColor: profile.accessoryColor,
    hairStyle: profile.hairStyle,
    shirtColor: profile.shirtColor, shirtModel: profile.shirtModel, pantsModel: profile.pantsModel, hijabModel: profile.hijabModel, shoeColor: profile.shoeColor,
    placeId,
    joinedAt: new Date().toISOString(),
    classroomPosition: { x: spawnX, y: spawnY, facing: 'front', seatId: null, moving: false },
    boardText: '',
  };

  await new Promise((resolve, reject) => {
    let settled = false;
    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED' && !settled) {
        settled = true;
        const { error } = await channel.track(trackedPresence);
        if (error) reject(error);
        else resolve();
      }
      if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(status) && !settled) {
        settled = true;
        reject(new Error(`Koneksi ruang gagal: ${status}`));
      }
    });
  });

  return {
    connected: true,
    userId,
    initialPosition: trackedPresence.classroomPosition,
    channel,
    sendMessage: async (payload) => {
      const status = await channel.send({ type: 'broadcast', event: 'room-message', payload });
      if (status !== 'ok') throw new Error('Pesan belum diterima server: '+status);
      return true;
    },
    sendSignal: async (payload) => {
      const { error } = await channel.send({ type: 'broadcast', event: 'voice-signal', payload });
      if (error) throw error;
      return true;
    },
    sendRoomActivity: async (payload) => {
      const { error } = await channel.send({ type: 'broadcast', event: 'classroom-action', payload: { ...payload, userId } });
      if (error) throw error;
      return true;
    },
    updatePresence: async (patch) => {
      trackedPresence = { ...trackedPresence, ...patch };
      const { error } = await channel.track(trackedPresence);
      if (error) throw error;
      return true;
    },
    leave: async () => {
      try { await channel.untrack(); } catch {}
      await supabase.removeChannel(channel);
      onMembers?.([], userId);
    },
  };
}
