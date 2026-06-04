import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open, Database } from "sqlite";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-key-for-dev";

let db: Database<sqlite3.Database, sqlite3.Statement>;

async function initDB() {
  db = await open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      title TEXT,
      banned INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      message TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
  `);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  await initDB();

  // API constraints check
  if (!process.env.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY environment variable is missing.");
  }

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password, title } = req.body;
      
      if (!name || !email || !password) {
        return res.status(400).json({ error: "E-posta, isim ve şifre zorunludur." });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: "Şifre en az 6 karakter olmalıdır." });
      }

      const existingUser = await db.get("SELECT * FROM users WHERE email = ?", [email]);
      if (existingUser) {
        return res.status(400).json({ error: "Bu e-posta adresi zaten kullanılıyor." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();

      await db.run(
        "INSERT INTO users (id, name, email, password, title, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
        [id, name, email, hashedPassword, title || "", createdAt]
      );

      const token = jwt.sign({ id, email }, JWT_SECRET, { expiresIn: '7d' });
      
      res.json({
        token,
        user: { id, name, email, title: title || "" }
      });
    } catch (error: any) {
      console.error("Register Error:", error);
      res.status(500).json({ error: "Kayıt olurken bir hata oluştu." });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "E-posta ve şifre zorunludur." });
      }

      const user = await db.get("SELECT * FROM users WHERE email = ?", [email]);
      if (!user) {
        return res.status(400).json({ error: "E-posta veya şifre hatalı." });
      }

      if (user.banned === 1) {
         return res.status(403).json({ error: "Hesabınız sistem yöneticisi tarafından askıya alınmıştır." });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(400).json({ error: "E-posta veya şifre hatalı." });
      }

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
      
      res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email, title: user.title }
      });
    } catch (error: any) {
      console.error("Login Error:", error);
      res.status(500).json({ error: "Giriş yaparken bir hata oluştu." });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Oturum bulunamadı." });
      }

      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string, email: string };
      
      const user = await db.get("SELECT * FROM users WHERE id = ?", [decoded.id]);
      
      if (!user) {
        return res.status(404).json({ error: "Kullanıcı bulunamadı." });
      }

      if (user.banned === 1) {
         return res.status(403).json({ error: "Hesabınız askıya alındı." });
      }

      res.json({ user: { id: user.id, name: user.name, email: user.email, title: user.title } });
    } catch (error: any) {
      res.status(401).json({ error: "Oturum süresi dolmuş veya geçersiz." });
    }
  });

  app.delete("/api/auth/delete", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Oturum bulunamadı." });
      }

      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string, email: string };
      
      const { password } = req.body;
      if (!password) {
        return res.status(400).json({ error: "Şifre zorunludur." });
      }

      const user = await db.get("SELECT * FROM users WHERE id = ?", [decoded.id]);
      
      if (!user) {
        return res.status(404).json({ error: "Kullanıcı bulunamadı." });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(400).json({ error: "Kimlik doğrulanamadı, şifre hatalı." });
      }

      // Remove the user
      await db.run("DELETE FROM users WHERE id = ?", [decoded.id]);

      res.json({ success: true, message: "Hesap başarıyla silindi." });
    } catch (error: any) {
      console.error("Delete Account Error:", error);
      if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
         return res.status(401).json({ error: "Oturum süresi dolmuş veya geçersiz." });
      }
      res.status(500).json({ error: "Hesap silinirken bir hata oluştu." });
    }
  });

  app.get("/api/admin/stats", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Oturum bulunamadı." });
      }

      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string, email: string };
      
      const ADMIN_EMAILS = ["burakcankarapinar2516@gmail.com"];
      if (!ADMIN_EMAILS.includes(decoded.email)) {
         return res.status(403).json({ error: "Yetkisiz erişim." });
      }

      const rows = await db.all("SELECT id, name, email, createdAt, banned FROM users");
      const users = rows.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        createdAt: u.createdAt,
        banned: u.banned === 1
      }));

      res.json({
        totalUsers: users.length,
        users: users
      });
    } catch (error: any) {
      console.error("Admin stats error:", error);
      res.status(500).json({ error: "Admin verisi alınamadı." });
    }
  });

  app.post("/api/admin/users/:userId/toggle-ban", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Oturum bulunamadı." });
      }

      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string, email: string };
      
      const ADMIN_EMAILS = ["burakcankarapinar2516@gmail.com"];
      if (!ADMIN_EMAILS.includes(decoded.email)) {
         return res.status(403).json({ error: "Yetkisiz erişim." });
      }

      const userId = req.params.userId;

      if (userId === decoded.id) {
         return res.status(400).json({ error: "Kendi hesabınızı banlayamazsınız." });
      }

      const user = await db.get("SELECT banned FROM users WHERE id = ?", [userId]);
      if (!user) {
         return res.status(404).json({ error: "Kullanıcı bulunamadı." });
      }

      // Toggle ban status
      const newBannedStatus = user.banned === 1 ? 0 : 1;
      await db.run("UPDATE users SET banned = ? WHERE id = ?", [newBannedStatus, userId]);

      res.json({ success: true, banned: newBannedStatus === 1 });
    } catch (error: any) {
      console.error("Admin toggle ban error:", error);
      res.status(500).json({ error: "İşlem gerçekleştirilemedi." });
    }
  });

  app.post("/api/admin/announcement", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Oturum bulunamadı." });
      }

      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string, email: string };
      
      const ADMIN_EMAILS = ["burakcankarapinar2516@gmail.com"];
      if (!ADMIN_EMAILS.includes(decoded.email)) {
         return res.status(403).json({ error: "Yetkisiz erişim." });
      }

      const { message } = req.body;
      if (!message) {
         return res.status(400).json({ error: "Mesaj zorunludur." });
      }

      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      await db.run("INSERT INTO announcements (id, message, createdAt) VALUES (?, ?, ?)", [id, message, createdAt]);

      res.json({ success: true, announcement: { id, message, createdAt } });
    } catch (error: any) {
      console.error("Post announcement error:", error);
      res.status(500).json({ error: "Duyuru paylaşılamadı." });
    }
  });

  app.get("/api/announcement", async (req, res) => {
    try {
      const latest = await db.get("SELECT * FROM announcements ORDER BY createdAt DESC LIMIT 1");
      res.json({ announcement: latest || null });
    } catch (error: any) {
      res.status(500).json({ error: "Duyurular alınamadı." });
    }
  });


  // Gemini API Route
  app.post("/api/advisor", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API key is not configured." });
      }

      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required." });
      }

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Sen bir freelancer için profesyonel bir finansal danışmansın. Yanıtlarını Türkçe, kısa, yüksek derecede pratik ve mobil uygulamada gösterime uygun (kısa cümleler, düzenli madde işaretleri vb.) şekilde hazırla.",
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "An error occurred with Gemini API." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // for express v4, use *
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
