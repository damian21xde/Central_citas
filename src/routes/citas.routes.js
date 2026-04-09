import { Router } from "express";
import pool from "../database.js";

const router = Router();

// Listar citas
router.get("/list", async (req, res) => {
  try {
    const [citas] = await pool.query(`
      SELECT c.*, 
        p.name AS paciente, 
        m.nombre AS medico, 
        e.nombre AS especialidad
      FROM citas c
      JOIN personas p ON c.paciente_id = p.id
      JOIN medicos m ON c.medico_id = m.id
      JOIN especialidades e ON m.especialidad_id = e.id
    `);
    res.render("citas/list", { citas });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mostrar formulario agendar cita
router.get("/add", async (req, res) => {
  console.log("Sesion completa:", req.session);
  console.log("Usuario:", req.session?.user);
  try {
    const [medicos] = await pool.query(`
      SELECT m.*, e.nombre AS especialidad 
      FROM medicos m 
      JOIN especialidades e ON m.especialidad_id = e.id
      WHERE m.activo = TRUE
    `);
    res.render("citas/add", { 
      medicos, 
      paciente: req.session.user 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Guardar cita
router.post("/add", async (req, res) => {
  try {
    const { paciente_id, medico_id, fecha, hora } = req.body;
    await pool.query("INSERT INTO citas SET ?", [{ paciente_id, medico_id, fecha, hora }]);
    res.redirect("/citas/miscitas");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mis citas
router.get("/miscitas", async (req, res) => {
  try {
    const paciente_id = req.session.user.id;
    const [citas] = await pool.query(`
      SELECT c.*, m.nombre AS medico, e.nombre AS especialidad
      FROM citas c
      JOIN medicos m ON c.medico_id = m.id
      JOIN especialidades e ON m.especialidad_id = e.id
      WHERE c.paciente_id = ?
    `, [paciente_id]);
    res.render("citas/miscitas", { citas });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancelar cita
router.get("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM citas WHERE id = ?", [id]);
    res.redirect("/citas/miscitas");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;