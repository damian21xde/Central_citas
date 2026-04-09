import { Router } from "express";
import pool from "../database.js";
import bcrypt from "bcryptjs";

const router = Router();

// Mostrar login
router.get("/login", (req, res) => {
  res.render("auth/login");
});

// Mostrar registro
router.get("/register", (req, res) => {
  res.render("auth/register");
});

// Procesar registro
router.post("/register", async (req, res) => {
  try {
    const { name, lastname, edad, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query("INSERT INTO personas SET ?", [{
      name, lastname, edad, email, password: hashedPassword
    }]);
    res.redirect("/auth/login");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Procesar login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Verificar si es admin
    if (email === 'admin@gmail.com' && password === 'admin') {
      req.session.user = { name: 'Administrador', rol: 'admin' };
      return res.redirect("/admin/menu");
    }

    const [rows] = await pool.query("SELECT * FROM personas WHERE email = ?", [email]);

    if (rows.length === 0) {
      return res.render("auth/login", { error: "Usuario no encontrado" });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.render("auth/login", { error: "Contraseña incorrecta" });
    }

    req.session.user = user;

    if (user.rol === 'medico') {
      res.redirect("/medico/menu");
    } else {
      res.redirect("/paciente/menu");
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
  router.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/auth/login");
});
});

export default router;