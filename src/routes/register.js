const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const pool = require('../config/db');
const DAOUsuario = require('../DAO/DAOUsuario');
const { registerUserValidator } = require('../schemas/usuarios');
const daoU = new DAOUsuario(pool);

const EMAIL_DUPLICADO = 'Ya existe una cuenta con ese correo electrónico';

router.get('/register', (req, res) => {
    if (req.session.userId) return res.redirect('/');
    res.render('register', { title: 'Crear cuenta', errors: [], error: null, formData: {} });
});

router.post('/register', registerUserValidator, (req, res) => {
    const errors = validationResult(req);
    const { nombre, email, password } = req.body;
    const formData = { nombre, email };

    const fallo = (estado, mensaje) => res.status(estado).render('register', {
        title: 'Crear cuenta',
        errors: [],
        error: mensaje,
        formData
    });

    if (!errors.isEmpty()) {
        return res.status(400).render('register', {
            title: 'Crear cuenta',
            errors: errors.array(),
            error: null,
            formData
        });
    }

    daoU.getUserByCorreo(email, (err, existente) => {
        if (err) {
            return fallo(500, 'No se pudo completar el registro');
        }
        if (existente) {
            return fallo(409, EMAIL_DUPLICADO);
        }

        bcrypt.hash(password, 10, (err, hash) => {
            if (err) {
                return fallo(500, 'No se pudo completar el registro');
            }
            daoU.addUsuario({ nombre: nombre.trim(), email, hash }, (err) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        return fallo(409, EMAIL_DUPLICADO);
                    }
                    return fallo(500, 'No se pudo completar el registro');
                }
                res.render('login', {
                    title: 'Iniciar sesión',
                    errors: [],
                    error: null,
                    formData: { email },
                    siguiente: '',
                    exito: 'Cuenta creada correctamente. Ya puedes iniciar sesión'
                });
            });
        });
    });
});

module.exports = router;
