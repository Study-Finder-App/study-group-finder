import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";
import { v4 as uuidv4 } from "uuid";
import db from "./src/db.ts";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;
  const httpServer = createServer(app);

  app.use(express.json());

  // --- API Routes ---

  // Auth
  app.post("/api/auth/signup", (req, res) => {
    const { username, password } = req.body;
    const id = uuidv4();
    try {
      db.prepare("INSERT INTO users (id, username, password) VALUES (?, ?, ?)").run(id, username, password);
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
      res.json({ user });
    } catch (err) {
      res.status(400).json({ error: "Username already exists" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password);
    if (user) {
      res.json({ user });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // User Profile
  app.get("/api/users/:id", (req, res) => {
    const user = db.prepare("SELECT id, username, major, courses, bio, avatar_url FROM users WHERE id = ?").get(req.params.id);
    res.json({ user });
  });

  app.put("/api/users/:id", (req, res) => {
    const { major, courses, bio, avatar_url } = req.body;
    db.prepare("UPDATE users SET major = ?, courses = ?, bio = ?, avatar_url = ? WHERE id = ?").run(major, courses, bio, avatar_url, req.params.id);
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    res.json({ user });
  });

  // Browse Users
  app.get("/api/users", (req, res) => {
    const { major, course } = req.query;
    let query = "SELECT id, username, major, courses, avatar_url FROM users WHERE 1=1";
    const params: any[] = [];
    if (major) {
      query += " AND major LIKE ?";
      params.push(`%${major}%`);
    }
    if (course) {
      query += " AND courses LIKE ?";
      params.push(`%${course}%`);
    }
    const users = db.prepare(query).all(...params);
    res.json({ users });
  });

  // Groups
  app.post("/api/groups", (req, res) => {
    const { name, description, creator_id } = req.body;
    const id = uuidv4();
    db.prepare("INSERT INTO groups (id, name, description, creator_id) VALUES (?, ?, ?, ?)").run(id, name, description, creator_id);
    db.prepare("INSERT INTO group_members (group_id, user_id) VALUES (?, ?)").run(id, creator_id);
    const group = db.prepare("SELECT * FROM groups WHERE id = ?").get(id);
    res.json({ group });
  });

  app.get("/api/groups", (req, res) => {
    const groups = db.prepare("SELECT * FROM groups").all();
    res.json({ groups });
  });

  app.get("/api/groups/:id", (req, res) => {
    const group = db.prepare("SELECT * FROM groups WHERE id = ?").get(req.params.id);
    const members = db.prepare(`
      SELECT u.id, u.username, u.avatar_url 
      FROM users u 
      JOIN group_members gm ON u.id = gm.user_id 
      WHERE gm.group_id = ?
    `).all(req.params.id);
    const messages = db.prepare(`
      SELECT m.*, u.username 
      FROM messages m 
      JOIN users u ON m.user_id = u.id 
      WHERE m.group_id = ? 
      ORDER BY m.timestamp ASC
    `).all(req.params.id);
    const whiteboard = db
      .prepare("SELECT data FROM whiteboard WHERE group_id = ?")
      .get(req.params.id) as { data: string } | undefined;
    res.json({ group, members, messages, whiteboard: whiteboard ? JSON.parse(whiteboard.data) : [] });
  });

  app.post("/api/groups/:id/join", (req, res) => {
    const { user_id } = req.body;
    try {
      db.prepare("INSERT INTO group_members (group_id, user_id) VALUES (?, ?)").run(req.params.id, user_id);
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ error: "Already a member" });
    }
  });

  // --- WebSocket Server ---

  const wss = new WebSocketServer({ server: httpServer });

  const clients = new Map<WebSocket, { userId: string; groupId: string }>();

  wss.on("connection", (ws) => {
    ws.on("message", (message) => {
      const data = JSON.parse(message.toString());

      if (data.type === "join") {
        clients.set(ws, { userId: data.userId, groupId: data.groupId });
      }

      if (data.type === "chat") {
        const { groupId, userId, content } = data;
        const id = uuidv4();
        db.prepare("INSERT INTO messages (id, group_id, user_id, content) VALUES (?, ?, ?, ?)").run(id, groupId, userId, content);
        const user = db.prepare("SELECT username FROM users WHERE id = ?").get(userId) as {username: string} | undefined;
        
        const broadcastData = JSON.stringify({
          type: "chat",
          message: { id, groupId, userId, content, username: user?.username ?? "Unknown", timestamp: new Date().toISOString() }
        });

        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            const clientInfo = clients.get(client);
            if (clientInfo?.groupId === groupId) {
              client.send(broadcastData);
            }
          }
        });
      }

      if (data.type === "whiteboard") {
        const { groupId, shapes } = data;
        db.prepare("INSERT OR REPLACE INTO whiteboard (group_id, data) VALUES (?, ?)").run(groupId, JSON.stringify(shapes));
        
        const broadcastData = JSON.stringify({
          type: "whiteboard",
          shapes
        });

        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            const clientInfo = clients.get(client);
            if (clientInfo?.groupId === groupId) {
              client.send(broadcastData);
            }
          }
        });
      }
    });

    ws.on("close", () => {
      clients.delete(ws);
    });
  });

  // --- Vite Setup ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
