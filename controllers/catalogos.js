import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { obtenerAulas } from "../models/aulas.js";
import { obtenerDocentes } from "../models/docentes.js";
import { listarUsuarios } from "../models/usuarios.js";
import { responderError } from "../utils/errores.js";

const CARPETA_CURSOS = join(fileURLToPath(new URL("..", import.meta.url)), "public", "img", "cursos");

export async function listarDocentes(req, res) {
    try {
        res.json(await obtenerDocentes());
    } catch (error) {
        responderError(res, error, "No se pudieron obtener los docentes");
    }
}

export async function listarAulas(req, res) {
    try {
        res.json(await obtenerAulas());
    } catch (error) {
        responderError(res, error, "No se pudieron obtener las aulas");
    }
}

export async function listarImagenesCursos(req, res) {
    try {
        const archivos = await readdir(CARPETA_CURSOS);
        const imagenes = archivos
            .filter(nombre => /^[A-Za-z0-9_-]+\.(png|jpe?g|webp|gif)$/.test(nombre))
            .sort()
            .map(nombre => "img/cursos/" + nombre);
        res.json(imagenes);
    } catch (error) {
        responderError(res, error, "No se pudieron obtener las imágenes");
    }
}

export async function listarTodosLosUsuarios(req, res) {
    try {
        res.json(await listarUsuarios());
    } catch (error) {
        responderError(res, error, "No se pudieron obtener los usuarios");
    }
}
