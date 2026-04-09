import { Router } from "express";
import pool from "../database.js";
import bcrypt from "bcryptjs";

const router = Router();

// Listar médicos
router.get("/list", async (req, res) => {
  try {
    const [medicos] = await pool.query(`
      SELECT m.*, e.nombre AS especialidad 
      FROM medicos m 
      JOIN especialidades e ON m.especialidad_id = e.id
    `);
    res.render("medicos/list", { medicos });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mostrar formulario agregar médico
router.get("/add", async (req, res) => {
  try {
    const [especialidades] = await pool.query("SELECT * FROM especialidades");
    res.render("medicos/add", { especialidades });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Guardar médico
router.post("/add", async (req, res) => {
  try {
    const { nombre, lastname, email, password, especialidad_id, consultorio } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    // 1. Insertar en personas con rol medico
    const [resultPersona] = await pool.query(
      "INSERT INTO personas SET ?",
      [{ name: nombre, lastname, edad: 0, email, password: hashedPassword, rol: 'medico' }]
    );

    // 2. Insertar en medicos vinculado a persona
    await pool.query(
      "INSERT INTO medicos SET ?",
      [{ nombre: `${nombre} ${lastname}`, especialidad_id, consultorio, persona_id: resultPersona.insertId }]
    );

    res.redirect("/medicos/list");
  } catch (err) {
    console.error("ERROR:", err.message);
    res.status(500).json({ message: err.message });
  }
});

// Eliminar médico
router.get("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM medicos WHERE id = ?", [id]);
    res.redirect("/medicos/list");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;