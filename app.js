import express from "express";
import session from "express-session";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { comprobarConexion } from "./config/db.js";
import { NOMBRE_COOKIE } from "./controllers/auth.js";
import { cargarUsuario } from "./middleware/auth.js";
import api from "./routes/api.js";
import paginas from "./routes/paginas.js";

const app = express();
const carpetaActual = fileURLToPath(new URL(".", import.meta.url));
const PUERTO = process.env.PORT || 3000;

let secretoSesion = process.env.SESSION_SECRET;
if (!secretoSesion) {
    secretoSesion = randomBytes(32).toString("hex");
    console.warn("SESSION_SECRET no está definido en .env: se usa un secreto temporal y las sesiones se perderán al reiniciar");
}

app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

app.set("view engine", "ejs");
app.set("views", join(carpetaActual, "views"));

app.use(express.json());
app.use(express.static(join(carpetaActual, "public")));

app.use(session({
    name: NOMBRE_COOKIE,
    secret: secretoSesion,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 2 * 60 * 60 * 1000
    }
}));
app.use(cargarUsuario);

app.use("/api", api);
app.use("/", paginas);

app.use((req, res) => {
    res.status(404).send("Página no encontrada");
});

app.listen(PUERTO, async () => {
    console.log("Servidor en http://localhost:" + PUERTO);
    await comprobarConexion();
});
