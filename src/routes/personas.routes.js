import { Router } from "express";
import pool from "../database.js";
import bcrypt from "bcryptjs";

const router = Router();

router.get('/add', (req, res) => {
  res.render('personas/add'); 
});

router.post("/add", async(req, res) => {
    console.log("Body recibido:", req.body);
    try {
        const {name, lastname, edad, email, password} = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newPersona = { name, lastname, edad, email, password: hashedPassword };
        await pool.query("INSERT INTO personas SET ?", [newPersona]);
        res.redirect("/personas/list");
    }
    catch(err) {
        res.status(500).json({ message: err.message });
    }   
});

router.get("/list", async (req, res) => {
  try {
    const [result] = await pool.query("SELECT * FROM personas");
    res.render("personas/list", { personas: result });
  } 
  catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/edit/:id", async(req, res) => {
    try {
       const {id} = req.params; 
       const [rows] = await pool.query("SELECT * FROM personas WHERE id= ?", [id]);
       const personaEdit = rows[0];
       res.render("personas/edit", { persona: personaEdit });
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}); 

router.post("/edit/:id", async(req, res) => {
    try {
        const {name, lastname, edad} = req.body;
        const {id} = req.params;
        const personaEdit = {name, lastname, edad};
        await pool.query("UPDATE personas SET ? WHERE id = ?", [personaEdit, id]);
        res.redirect("/personas/list");
    } catch (err) {
         res.status(500).json({ message: err.message });
    }
});

router.get("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM personas WHERE id = ?", [id]);
    res.redirect("/personas/list");
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
export default router;