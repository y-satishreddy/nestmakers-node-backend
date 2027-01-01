const express = require("express");
const mysql = require("mysql2");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

/* ================= MYSQL ================= */
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "your_db_password",
  database: process.env.DB_NAME || "blog_app",
});

db.connect((err) => {
  if (err) console.log(err);
  else console.log("MySQL Connected");
});

/* ================= CREATE UPLOAD FOLDER ================= */
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

/* ================= MULTER ================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

/* ================= HELPER: SLUG ================= */
const createSlug = (title) =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/* =========================================================
   IMAGE UPLOAD FROM REACT QUILL EDITOR
========================================================= */
app.post("/api/upload", upload.single("image"), (req, res) => {
  const url = `http://localhost:5000/uploads/${req.file.filename}`;
  res.json({ url });
});

/* =========================================================
   CREATE BLOG
========================================================= */
app.post("/api/blogs", upload.single("image"), (req, res) => {
  const { title, date, keywords, shortDesc, content } = req.body;

  if (!title) {
    return res.status(400).json({ message: "Title required" });
  }

  const slug = createSlug(title);
  const image = req.file ? req.file.filename : null;

  const sql = `
    INSERT INTO blogs 
    (title, slug, date, keywords, shortDesc, content, image, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'published')
  `;

  db.query(
    sql,
    [title, slug, date, keywords, shortDesc, content, image],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json(err);
      }

      res.json({
        message: "Blog created",
        id: result.insertId,
      });
    }
  );
});

/* =========================================================
   GET ALL BLOGS (ADMIN PANEL)
========================================================= */
app.get("/api/blogs", (req, res) => {
  db.query("SELECT * FROM blogs ORDER BY id DESC", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

/* =========================================================
   GET BLOG BY SLUG (FRONTEND VIEW PAGE)
========================================================= */
app.get("/api/blog/:slug", (req, res) => {
  db.query(
    "SELECT * FROM blogs WHERE slug=?",
    [req.params.slug],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result[0]);
    }
  );
});

/* =========================================================
   UPDATE BLOG (MATCHES YOUR REACT EDIT MODE)
========================================================= */
app.put("/api/blogs/:id", upload.single("image"), (req, res) => {
  const id = req.params.id;
  const { title, date, keywords, shortDesc, content } = req.body;

  const slug = createSlug(title);
  const image = req.file ? req.file.filename : null;

  if (image) {
    const sql = `
      UPDATE blogs 
      SET title=?, slug=?, date=?, keywords=?, shortDesc=?, content=?, image=? 
      WHERE id=?
    `;

    db.query(
      sql,
      [title, slug, date, keywords, shortDesc, content, image, id],
      (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Blog updated" });
      }
    );
  } else {
    const sql = `
      UPDATE blogs 
      SET title=?, slug=?, date=?, keywords=?, shortDesc=?, content=? 
      WHERE id=?
    `;

    db.query(
      sql,
      [title, slug, date, keywords, shortDesc, content, id],
      (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Blog updated" });
      }
    );
  }
});

/* =========================================================
   DELETE BLOG
========================================================= */
app.delete("/api/blogs/:id", (req, res) => {
  db.query("DELETE FROM blogs WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Deleted" });
  });
});
/* =========================================================
   CREATE CAREER
========================================================= */
app.post("/api/careers", (req, res) => {
  const {
    title = "",
    company = "",
    project = "",
    location = "",
    experience = "",
    salary = "",
    openings = 0,
    descriptionHTML = "",
  } = req.body;

  if (!title || !company || !project) {
    return res.status(400).json({
      message: "Title, company and project are required",
    });
  }

  const sql = `
    INSERT INTO careers
    (title, company, project, location, experience, salary, openings, descriptionHTML)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      title,
      company,
      project,
      location,
      experience,
      salary,
      Number(openings) || 0,
      descriptionHTML,
    ],
    (err, result) => {
      if (err) {
        console.log("CREATE ERROR:", err);
        return res.status(500).json({ message: "DB error" });
      }

      res.json({
        message: "Career created",
        id: result.insertId,
      });
    }
  );
});

/* =========================================================
   GET ALL CAREERS
========================================================= */
app.get("/api/careers", (req, res) => {
  const sql = "SELECT * FROM careers ORDER BY id DESC";

  db.query(sql, (err, result) => {
    if (err) {
      console.log("GET ALL ERROR:", err);
      return res.status(500).json({ message: "DB error" });
    }

    res.json(result);
  });
});

/* =========================================================
   GET CAREER BY ID
========================================================= */
app.get("/api/careers/:id", (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM careers WHERE id=?", [id], (err, result) => {
    if (err) {
      console.log("GET ONE ERROR:", err);
      return res.status(500).json({ message: "DB error" });
    }

    if (!result.length) {
      return res.status(404).json({ message: "Career not found" });
    }

    res.json(result[0]);
  });
});

/* =========================================================
   UPDATE CAREER
========================================================= */
app.put("/api/careers/:id", (req, res) => {
  const { id } = req.params;

  const {
    title = "",
    company = "",
    project = "",
    location = "",
    experience = "",
    salary = "",
    openings = 0,
    descriptionHTML = "",
  } = req.body;

  if (!title || !company || !project) {
    return res.status(400).json({
      message: "Title, company and project are required",
    });
  }

  const sql = `
    UPDATE careers SET
      title=?,
      company=?,
      project=?,
      location=?,
      experience=?,
      salary=?,
      openings=?,
      descriptionHTML=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      title,
      company,
      project,
      location,
      experience,
      salary,
      Number(openings) || 0,
      descriptionHTML,
      id,
    ],
    (err, result) => {
      if (err) {
        console.log("UPDATE ERROR:", err);
        return res.status(500).json({ message: "DB error" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Career not found" });
      }

      res.json({ message: "Career updated" });
    }
  );
});

/* =========================================================
   DELETE CAREER
========================================================= */
app.delete("/api/careers/:id", (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM careers WHERE id=?", [id], (err, result) => {
    if (err) {
      console.log("DELETE ERROR:", err);
      return res.status(500).json({ message: "DB error" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Career not found" });
    }

    res.json({ message: "Career deleted" });
  });
});


/* =========================================================
   SERVER
========================================================= */
app.listen(5000, () => console.log("Server running on 5000"));
