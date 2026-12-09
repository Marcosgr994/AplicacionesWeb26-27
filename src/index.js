require('dotenv').config();
const express = require('express');
const path = require('path');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

let secretoSesion = process.env.SESSION_SECRET;
if (!secretoSesion) {
    secretoSesion = crypto.randomBytes(32).toString('hex');
    console.warn('SESSION_SECRET no está definido en .env: se usa un secreto temporal');
}

// Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
    key: 'aw.sid',
    secret: secretoSesion,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 2 * 60 * 60 * 1000
    }
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Datos de sesión disponibles en todas las vistas
app.use((req, res, next) => {
    res.locals.nombre = req.session.nombre || null;
    res.locals.rol = req.session.rol || 'invitado';
    res.locals.userId = req.session.userId || null;
    res.locals.ruta = req.path;
    res.locals.formatearFecha = (valor) => {
        if (!valor) return '';
        const partes = String(valor).slice(0, 10).split('-');
        return partes.length === 3 ? partes[2] + '/' + partes[1] + '/' + partes[0] : valor;
    };
    next();
});

// Routes
const inicioRoutes = require('./routes/inicio');
const loginRoutes = require('./routes/login');
const registerRoutes = require('./routes/register');
const cursosRoutes = require('./routes/cursos');
const docentesRoutes = require('./routes/docentes');
const aulasRoutes = require('./routes/aulas');
const matriculasRoutes = require('./routes/matriculas');
const perfilRoutes = require('./routes/perfil');
const adminRoutes = require('./routes/admin');

app.use('/', inicioRoutes);
app.use('/', loginRoutes);
app.use('/', registerRoutes);
app.use('/', cursosRoutes);
app.use('/', docentesRoutes);
app.use('/', aulasRoutes);
app.use('/', matriculasRoutes);
app.use('/', perfilRoutes);
app.use('/', adminRoutes);

// Página no encontrada
app.use((req, res) => {
    res.status(404).render('error', {
        title: 'Página no encontrada',
        message: 'La página que buscas no existe.'
    });
});

// Errores no controlados
app.use((error, req, res, next) => {
    console.error('Error no controlado:', error.message);
    if (res.headersSent) return next(error);
    res.status(500).render('error', {
        title: 'Error',
        message: 'Ha ocurrido un error interno del servidor'
    });
});

// Server
app.listen(PORT, () => {
    console.log(`Centro de Formación en http://localhost:${PORT}`);
});
