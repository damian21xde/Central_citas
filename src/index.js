import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { engine } from "express-handlebars";
import morgan from "morgan";
import session from "express-session";
import personasRoute from "./routes/personas.routes.js";
import authRoute from "./routes/auth.routes.js";
import medicosRoute from "./routes/medicos.routes.js";
import citasRoute from "./routes/citas.routes.js";
import pool from "./database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set("port", process.env.PORT || 3000);
app.set("views", path.join(__dirname, "views"));
app.engine(".hbs", engine({
  defaultLayout: "main",
  layoutsDir: path.join(app.get("views"), "layouts"),
  partialsDir: path.join(app.get("views"), "partials"),
  extname: ".hbs"
}));
app.set("view engine", ".hbs");

app.use(morgan("dev"));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());


app.use(session({
  secret: "secreto123",
  resave: false,
  saveUninitialized: false
}));

app.get("/", (req, res) => res.render("index"));

app.get("/paciente/menu", (req, res) => {
  if (!req.session.user) return res.redirect("/auth/login");
  res.render("paciente/menu", { user: req.session.user });
});
app.get("/medico/menu", (req, res) => {
  if (!req.session.user) return res.redirect("/auth/login");
  if (req.session.user.rol !== 'medico') return res.redirect("/paciente/menu");
  res.render("medico/menu", { user: req.session.user });
});
app.get("/medico/citas", async (req, res) => {
  if (!req.session.user) return res.redirect("/auth/login");
  try {
    const hoy = new Date().toISOString().split('T')[0];
    const [citas] = await pool.query(`
      SELECT c.*, p.name AS paciente, p.lastname AS apellido, e.nombre AS especialidad
      FROM citas c
      JOIN personas p ON c.paciente_id = p.id
      JOIN medicos m ON c.medico_id = m.id
      JOIN especialidades e ON m.especialidad_id = e.id
      WHERE m.persona_id = ? AND c.fecha = ?
      ORDER BY c.hora ASC
    `, [req.session.user.id, hoy]);
    res.render("medico/citas", { user: req.session.user, citas, hoy });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin - Menu
app.get("/admin/menu", (req, res) => {
  if (!req.session.user || req.session.user.rol !== 'admin') return res.redirect("/auth/login");
  res.render("admin/menu", { user: req.session.user });
});

// Admin - Pacientes
app.get("/admin/pacientes", async (req, res) => {
  if (!req.session.user || req.session.user.rol !== 'admin') return res.redirect("/auth/login");
  try {
    const [pacientes] = await pool.query("SELECT * FROM personas WHERE rol = 'paciente'");
    res.render("admin/pacientes", { pacientes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/admin/pacientes/delete/:id", async (req, res) => {
  if (!req.session.user || req.session.user.rol !== 'admin') return res.redirect("/auth/login");
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM citas WHERE paciente_id = ?", [id]);
    await pool.query("DELETE FROM personas WHERE id = ?", [id]);
    res.redirect("/admin/pacientes");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin - Médicos
app.get("/admin/medicos", async (req, res) => {
  if (!req.session.user || req.session.user.rol !== 'admin') return res.redirect("/auth/login");
  try {
    const [medicos] = await pool.query(`
      SELECT m.*, e.nombre AS especialidad 
      FROM medicos m 
      JOIN especialidades e ON m.especialidad_id = e.id
    `);
    res.render("admin/medicos", { medicos });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/admin/medicos/delete/:id", async (req, res) => {
  if (!req.session.user || req.session.user.rol !== 'admin') return res.redirect("/auth/login");
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM citas WHERE medico_id = ?", [id]);
    await pool.query("DELETE FROM personas WHERE id = (SELECT persona_id FROM medicos WHERE id = ?)", [id]);
    await pool.query("DELETE FROM medicos WHERE id = ?", [id]);
    res.redirect("/admin/medicos");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin - Citas
app.get("/admin/citas", async (req, res) => {
  if (!req.session.user || req.session.user.rol !== 'admin') return res.redirect("/auth/login");
  try {
    const [citas] = await pool.query(`
      SELECT c.*, p.name AS paciente, p.lastname AS apellido,
        m.nombre AS medico, e.nombre AS especialidad
      FROM citas c
      JOIN personas p ON c.paciente_id = p.id
      JOIN medicos m ON c.medico_id = m.id
      JOIN especialidades e ON m.especialidad_id = e.id
      ORDER BY c.fecha DESC, c.hora ASC
    `);
    res.render("admin/citas", { citas });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.use("/auth", authRoute);
app.use("/personas", personasRoute);
app.use("/medicos", medicosRoute);
app.use("/citas", citasRoute);

app.use(express.static(path.join(__dirname, "..", "public")));

app.listen(app.get("port"), () => {
  console.log("Servidor corriendo en http://localhost:" + app.get("port"));
});