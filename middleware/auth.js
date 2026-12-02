export function cargarUsuario(req, res, next) {
    res.locals.usuario = req.session && req.session.usuario ? req.session.usuario : null;
    next();
}

export function requiereLogin(req, res, next) {
    if (!req.session || !req.session.usuario) {
        return res.status(401).json({ error: "Debes iniciar sesión" });
    }
    next();
}

export function requiereAdmin(req, res, next) {
    if (!req.session || !req.session.usuario) {
        return res.status(401).json({ error: "Debes iniciar sesión" });
    }
    if (req.session.usuario.rol !== "admin") {
        return res.status(403).json({ error: "No tienes permisos para realizar esta operación" });
    }
    next();
}

export function requiereAlumno(req, res, next) {
    if (!req.session || !req.session.usuario) {
        return res.status(401).json({ error: "Debes iniciar sesión" });
    }
    if (req.session.usuario.rol !== "alumno") {
        return res.status(403).json({ error: "Solo los alumnos pueden realizar esta operación" });
    }
    next();
}

export function controlarAcceso(acceso) {
    return (req, res, next) => {
        const usuario = req.session && req.session.usuario;
        if (acceso === "publico") return next();
        if (acceso === "invitado") return usuario ? res.redirect("/") : next();
        if (!usuario) return res.redirect("/login?siguiente=" + encodeURIComponent(req.originalUrl));
        if (acceso === "alumno" && usuario.rol === "admin") return res.redirect("/admin/matriculas");
        if (acceso === "admin" && usuario.rol !== "admin") {
            return res.status(403).render("acceso-denegado", { titulo: "Acceso restringido", pagina: "", scripts: [] });
        }
        next();
    };
}
