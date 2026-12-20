const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { WebcastPushConnection } = require('tiktok-live-connector');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Serve the game folder directly so you can open the game from the same URL!
app.use(express.static(path.join(__dirname, 'color_clash')));

const VALID_COLORS = [
  "red", "orange", "gold", "lime", "green", "mint", "cyan", "sky",
  "blue", "indigo", "violet", "magenta", "pink", "rose", "silver", "olive",
  "brown", "teal", "periwinkle", "lilac", "blush", "amber", "seafoam", "purple"
];

let activeTiktok = null;
let currentUsername = null;

function connectToTikTok(username) {
  const cleanUser = username.replace(/^@/, '').trim();
  if (!cleanUser) return;

  if (activeTiktok && currentUsername === cleanUser) {
    io.emit('tiktokStatus', `Connected to @${cleanUser}`);
    return;
  }

  if (activeTiktok) {
    try { activeTiktok.disconnect(); } catch (e) {}
  }

  currentUsername = cleanUser;
  activeTiktok = new WebcastPushConnection(cleanUser, {
    processInitialData: false,
    enableExtendedGiftInfo: false
  });

  io.emit('tiktokStatus', `Connecting to @${cleanUser}...`);

  activeTiktok.connect()
    .then(state => {
      console.log(`Connected to roomId ${state.roomId} (@${cleanUser})`);
      io.emit('tiktokStatus', `Connected to @${cleanUser} LIVE!`);
    })
    .catch(err => {
      console.error('TikTok connection error:', err.message);
      io.emit('tiktokStatus', `Could not connect to @${cleanUser} (Make sure you are LIVE!)`);
      activeTiktok = null;
      currentUsername = null;
    });

  activeTiktok.on('chat', (data) => {
    const raw = (data.comment || '').trim().toLowerCase();
    // Match if viewer types "red", "!red", or a short message containing the color name
    const words = raw.replace(/[^a-z\s]/g, '').split(/\s+/);
    const matched = VALID_COLORS.find(c => words.includes(c));

    if (matched) {
      const user = data.uniqueId || data.nickname || 'Viewer';
      console.log(`[CHAT] @${user} picked ${matched}`);
      io.emit('colorPick', { username: user, color: matched });
    }
  });

  activeTiktok.on('disconnected', () => {
    io.emit('tiktokStatus', `Disconnected from @${cleanUser}`);
    activeTiktok = null;
    currentUsername = null;
  });
}

io.on('connection', (socket) => {
  if (currentUsername) {
    socket.emit('tiktokStatus', `Connected to @${currentUsername} LIVE!`);
  }
  socket.on('joinTikTok', (username) => {
    connectToTikTok(username);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Color Clash TikTok Server running on port ${PORT}`);
});
