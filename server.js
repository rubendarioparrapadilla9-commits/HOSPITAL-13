
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const players = new Map();

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav"
};

const server = http.createServer((req, res) => {
  const pathname = new URL(
    req.url,
    `http://${req.headers.host || "localhost"}`
  ).pathname;

  if (pathname === "/health") {
    res.writeHead(200, {
      "Content-Type": "application/json"
    });
    return res.end(JSON.stringify({
      status: "online",
      game: "INFINITE HOSPITAL",
      players: players.size
    }));
  }

  let requestedPath = pathname === "/"
    ? "index.html"
    : decodeURIComponent(pathname).replace(/^\/+/, "");

  const filePath = path.resolve(PUBLIC_DIR, requestedPath);

  if (
    filePath !== PUBLIC_DIR &&
    !filePath.startsWith(PUBLIC_DIR + path.sep)
  ) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end("Not Found");
    }

    const ext = path.extname(filePath).toLowerCase();

    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });

    res.end(data);
  });
});

const wss = new WebSocket.Server({ server });

function broadcast(data, excluded = null) {
  const message = JSON.stringify(data);

  for (const client of wss.clients) {
    if (
      client !== excluded &&
      client.readyState === WebSocket.OPEN
    ) {
      client.send(message);
    }
  }
}

wss.on("connection", (ws) => {
  const playerId = crypto.randomUUID();

  const player = {
    id: playerId,
    name: "Explorador",
    x: 0,
    y: 0,
    z: 0
  };

  players.set(playerId, player);

  ws.playerId = playerId;

  ws.send(JSON.stringify({
    type: "welcome",
    player,
    players: Array.from(players.values())
      .filter(p => p.id !== playerId)
  }));

  broadcast({
    type: "player_joined",
    player
  }, ws);

  ws.on("message", (raw) => {
    if (raw.length > 4096) return;

    let data;

    try {
      data = JSON.parse(raw.toString());
    } catch {
      return;
    }

    const currentPlayer = players.get(playerId);

    if (!currentPlayer || !data || typeof data !== "object") {
      return;
    }

    if (data.type === "set_name") {
      if (typeof data.name !== "string") return;

      const name = data.name.trim().slice(0, 20);

      if (!name) return;

      currentPlayer.name = name;

      broadcast({
        type: "player_updated",
        player: currentPlayer
      });
    }

    if (data.type === "move") {
      const position = data.position;

      if (!position || typeof position !== "object") return;

      const values = [position.x, position.y, position.z];

      if (!values.every(
        value => typeof value === "number" &&
        Number.isFinite(value) &&
        Math.abs(value) < 10000
      )) return;

      currentPlayer.x = position.x;
      currentPlayer.y = position.y;
      currentPlayer.z = position.z;

      broadcast({
        type: "player_moved",
        player: currentPlayer
      }, ws);
    }
  });

  ws.on("close", () => {
    players.delete(playerId);

    broadcast({
      type: "player_left",
      playerId
    });
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error.message);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("INFINITE HOSPITAL");
  console.log("Server: ONLINE");
  console.log(`Port: ${PORT}`);
  console.log("--------------------------------");
});
                   
