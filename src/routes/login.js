const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { validationResult } = require('express-validator');
const pool = require('../config/db');
const DAOUsuario = require('../DAO/DAOUsuario');
const { loginUserValidator } = require('../schemas/usuarios');
const daoU = new DAOUsuario(pool);

const MENSAJE_CREDENCIALES = 'Correo o contraseña incorrectos';

function esHashBcrypt(almacenada) {
    return /^\$2[aby]\$\d{2}\$/.test(almacenada);
}

function verificarClave(clave, almacenada, callback) {
    if (esHashBcrypt(almacenada)) {
        return bcrypt.compare(clave, almacenada, callback);
    }
    const a = Buffer.from(clave);
    const b = Buffer.from(almacenada);
    callback(null, a.length === b.length && crypto.timingSafeEqual(a, b));
}

function rutaSegura(ruta) {
    return typeof ruta === 'string' && /^\/(?![\/\\])/.test(ruta) ? ruta : null;
}

router.get('/login', (req, res) => {
    if (req.session.userId) return res.redirect('/');
    res.render('login', {
        title: 'Iniciar sesión',
        errors: [],
        error: null,
        formData: {},
        siguiente: rutaSegura(req.query.siguiente) || ''
    });
});

router.post('/login', loginUserValidator, (req, res) => {
    const errors = validationResult(req);
    const siguiente = rutaSegura(req.body.siguiente) || '';

    if (!errors.isEmpty()) {
        return res.status(400).render('login', {
            title: 'Iniciar sesión',
            errors: errors.array(),
            error: null,
            formData: { email: req.body.email },
            siguiente
        });
    }

    const { email, password } = req.body;

    const fallo = (estado, mensaje) => res.status(estado).render('login', {
        title: 'Iniciar sesión',
        errors: [],
        error: mensaje,
        formData: { email },
        siguiente
    });

    daoU.getUserByCorreo(email, (err, usuario) => {
        if (err) {
            return fallo(500, 'No se pudo iniciar la sesión');
        }
        if (!usuario) {
            return fallo(401, MENSAJE_CREDENCIALES);
        }

        verificarClave(password, usuario.password, (err, correcta) => {
            if (err) {
                return fallo(500, 'No se pudo iniciar la sesión');
            }
            if (!correcta) {
                return fallo(401, MENSAJE_CREDENCIALES);
            }
            if (!usuario.activo) {
                return fallo(403, 'La cuenta está desactivada. Contacta con el centro de formación');
            }

            if (!esHashBcrypt(usuario.password)) {
                bcrypt.hash(password, 10, (err, hash) => {
                    if (!err) daoU.updatePassword(usuario.id_usuario, hash);
                });
            }

            req.session.regenerate(err => {
                if (err) {
                    return fallo(500, 'No se pudo iniciar la sesión');
                }
                req.session.userId = usuario.id_usuario;
                req.session.rol = usuario.rol;
                req.session.nombre = usuario.nombre;
                req.session.email = usuario.email;
                req.session.save(() => {
                    if (siguiente) return res.redirect(siguiente);
                    res.redirect(usuario.rol === 'admin' ? '/admin' : '/');
                });
            });
        });
    });
});

router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('aw.sid');
        res.redirect('/');
    });
});

module.exports = router;
