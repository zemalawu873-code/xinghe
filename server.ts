import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import fs from "fs";
import { initDb, getPool } from "./src/lib/mysql";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const DATA_PATH = path.join(process.cwd(), "src/data/scores.json");
const KB_PATH = path.join(process.cwd(), "src/data/knowledge.json");

// -- JSON Fallback Helpers --
const loadScores = () => {
  try {
    if (fs.existsSync(DATA_PATH)) {
      return JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
    }
  } catch (e) {
    console.error("Error loading scores:", e);
  }
  return [];
};

const loadKB = (defaults: any[]) => {
  try {
    if (fs.existsSync(KB_PATH)) {
      return JSON.parse(fs.readFileSync(KB_PATH, "utf8"));
    }
    if (!fs.existsSync(path.dirname(KB_PATH))) {
      fs.mkdirSync(path.dirname(KB_PATH), { recursive: true });
    }
    fs.writeFileSync(KB_PATH, JSON.stringify(defaults, null, 2), "utf8");
    return defaults;
  } catch (e) {
    console.error("Error loading KB:", e);
  }
  return defaults;
};

const saveScoresLocal = (data: any[]) => {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("Error saving scores:", e);
  }
};

const saveKBLocal = (data: any[]) => {
  try {
    fs.writeFileSync(KB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("Error saving KB:", e);
  }
};

const initialKB = [
  { id: 1, question: "学校的提档比例是多少？", answer: "我们的提档比例通常按照招生计划的100%-105%进行投档，具体视各省生源情况而定。", category: "录取政策" },
  { id: 2, question: "计算机专业的男女比例如何？", answer: "近三年计算机专业的男女比例大约在 7:3 左右。", category: "专业详情" },
  { id: 3, question: "转专业有什么要求？", answer: "学生在读完第一学年后，成绩排名在专业前10%的学生有资格申请转专业。", category: "流程类" }
];

let mockKnowledgeBase = loadKB(initialKB);
let mockScores = loadScores();
let useMysql = false;

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize DB
  useMysql = await initDb();

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // -- Persistence Logic --
  const getScoresData = async () => {
    if (useMysql) {
      const db = getPool();
      const [rows]: any = await db.query('SELECT * FROM scores ORDER BY id DESC');
      return rows;
    }
    return mockScores;
  };

  const getKnowledgeData = async () => {
    if (useMysql) {
      const db = getPool();
      const [rows]: any = await db.query('SELECT * FROM knowledge ORDER BY id ASC');
      return rows;
    }
    return mockKnowledgeBase;
  };

  // API Routes
  app.get("/api/scores", async (req, res) => {
    const { province, year, type } = req.query;
    
    if (useMysql) {
      try {
        const db = getPool();
        let query = 'SELECT * FROM scores WHERE 1=1';
        const params: any[] = [];
        
        if (province) { query += ' AND province = ?'; params.push(province); }
        if (year) { query += ' AND year = ?'; params.push(year); }
        if (type) { query += ' AND type = ?'; params.push(type); }
        
        const [rows]: any = await db.query(query, params);
        return res.json(rows);
      } catch (e) {
        return res.status(500).json({ error: (e as Error).message });
      }
    }

    let filtered = mockScores;
    if (province) filtered = filtered.filter(s => s.province === province);
    if (year) filtered = filtered.filter(s => s.year === year);
    if (type) filtered = filtered.filter(s => s.type === type);
    res.json(filtered);
  });

  app.post("/api/scores/batch-delete", async (req, res) => {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: "Invalid IDs" });
    }

    if (useMysql) {
      try {
        const db = getPool();
        const [result]: any = await db.query('DELETE FROM scores WHERE id IN (?)', [ids]);
        return res.json({ success: true, deletedCount: result.affectedRows });
      } catch (e) {
        return res.status(500).json({ error: (e as Error).message });
      }
    }

    const initialCount = mockScores.length;
    mockScores = mockScores.filter(s => !ids.includes(s.id));
    saveScoresLocal(mockScores);
    res.json({ success: true, deletedCount: initialCount - mockScores.length });
  });

  app.post("/api/scores/batch", async (req, res) => {
    const { data } = req.body;
    if (!Array.isArray(data)) return res.status(400).json({ error: "Invalid data format" });

    if (useMysql) {
      try {
        const db = getPool();
        const values = data.map(item => [
          item.university || '未知',
          parseInt(item.year) || new Date().getFullYear(),
          item.province || '未知',
          item.major || '-',
          item.type || '综合',
          parseInt(item.minScore) || 0,
          parseInt(item.rank) || 0
        ]);
        
        const [result]: any = await db.query(
          'INSERT INTO scores (university, year, province, major, type, minScore, rank) VALUES ?',
          [values]
        );
        return res.json({ success: true, count: result.affectedRows });
      } catch (e) {
        return res.status(500).json({ error: (e as Error).message });
      }
    }

    let maxId = mockScores.length > 0 ? Math.max(...mockScores.map(s => s.id)) : 0;
    const newItems = data.map((item, index) => ({
      id: maxId + index + 1,
      university: item.university || '未知',
      year: item.year || new Date().getFullYear().toString(),
      province: item.province || '未知',
      major: item.major || '-',
      type: item.type || '综合',
      minScore: parseInt(item.minScore) || 0,
      rank: parseInt(item.rank) || 0
    }));
    mockScores.push(...newItems);
    saveScoresLocal(mockScores);
    res.json({ success: true, count: newItems.length });
  });

  app.get("/api/knowledge", async (req, res) => {
    const kb = await getKnowledgeData();
    res.json(kb);
  });

  app.post("/api/knowledge", async (req, res) => {
    const { question, answer, category } = req.body;
    
    if (useMysql) {
      try {
        const db = getPool();
        const [result]: any = await db.query(
          'INSERT INTO knowledge (question, answer, category) VALUES (?, ?, ?)',
          [question, answer, category]
        );
        return res.json({ id: result.insertId, question, answer, category });
      } catch (e) {
        return res.status(500).json({ error: (e as Error).message });
      }
    }

    const newItem = { id: Date.now(), question, answer, category };
    mockKnowledgeBase.push(newItem);
    saveKBLocal(mockKnowledgeBase);
    res.json(newItem);
  });

  app.put("/api/knowledge/:id", async (req, res) => {
    const { id } = req.params;
    const { question, answer, category } = req.body;

    if (useMysql) {
      try {
        const db = getPool();
        await db.query(
          'UPDATE knowledge SET question = ?, answer = ?, category = ? WHERE id = ?',
          [question, answer, category, id]
        );
        return res.json({ id: parseInt(id), question, answer, category });
      } catch (e) {
        return res.status(500).json({ error: (e as Error).message });
      }
    }

    const index = mockKnowledgeBase.findIndex(kb => kb.id === parseInt(id));
    if (index !== -1) {
      mockKnowledgeBase[index] = { ...mockKnowledgeBase[index], question, answer, category };
      saveKBLocal(mockKnowledgeBase);
      return res.json(mockKnowledgeBase[index]);
    }
    res.status(404).json({ error: "Not found" });
  });

  app.delete("/api/knowledge/:id", async (req, res) => {
    const { id } = req.params;

    if (useMysql) {
      try {
        const db = getPool();
        await db.query('DELETE FROM knowledge WHERE id = ?', [id]);
        return res.json({ success: true });
      } catch (e) {
        return res.status(500).json({ error: (e as Error).message });
      }
    }

    mockKnowledgeBase = mockKnowledgeBase.filter(kb => kb.id !== parseInt(id));
    saveKBLocal(mockKnowledgeBase);
    res.json({ success: true });
  });

  app.post("/api/recommend", async (req, res) => {
    const { score, province, subjectType } = req.body;
    const numScore = parseInt(score, 10);
    if (isNaN(numScore)) return res.status(400).json({ error: "Invalid score" });

    let dataToFilter = [];
    if (useMysql) {
      const db = getPool();
      const [rows]: any = await db.query(
        'SELECT * FROM scores WHERE province = ? AND (type = ? OR type = "综合" OR type = "不限")',
        [province, subjectType]
      );
      dataToFilter = rows;
    } else {
      dataToFilter = mockScores.filter(s => 
        s.province === province && (s.type === subjectType || s.type === '综合' || s.type === '不限')
      );
    }

    const reach: any[] = [];
    const match: any[] = [];
    const safety: any[] = [];

    dataToFilter.forEach((s: any) => {
      const diff = numScore - s.minScore;
      if (diff >= -10 && diff < 0) reach.push(s);
      else if (diff >= 0 && diff <= 10) match.push(s);
      else if (diff > 10 && diff <= 30) safety.push(s);
    });

    res.json({ 
      reach: reach.slice(0, 3), 
      match: match.slice(0, 3), 
      safety: safety.slice(0, 3) 
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist", "client");
    app.use(express.static(distPath));
    app.get("*", (req, res) => res.sendFile(path.join(distPath, "index.html")));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
