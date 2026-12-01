import express from "express";
import { login, logout, registro, sesion } from "../controllers/auth.js";
import { listarAulas, listarDocentes, listarImagenesCursos, listarTodosLosUsuarios } from "../controllers/catalogos.js";
import { actualizar, crear, detalle, eliminar, listar } from "../controllers/cursos.js";
import { requiereAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/auth/registro", registro);
router.post("/auth/login", login);
router.post("/auth/logout", logout);
router.get("/auth/sesion", sesion);

router.get("/cursos", listar);
router.get("/cursos/:id", detalle);
router.post("/cursos", requiereAdmin, crear);
router.put("/cursos/:id", requiereAdmin, actualizar);
router.delete("/cursos/:id", requiereAdmin, eliminar);

router.get("/docentes", listarDocentes);
router.get("/aulas", listarAulas);
router.get("/imagenes/cursos", requiereAdmin, listarImagenesCursos);
router.get("/usuarios", requiereAdmin, listarTodosLosUsuarios);

router.use((req, res) => {
    res.status(404).json({ error: "Recurso no encontrado" });
});

export default router;
