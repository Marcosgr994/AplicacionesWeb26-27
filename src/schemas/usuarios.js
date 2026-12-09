const { body } = require('express-validator');

const EXPRESION_CLAVE = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;

const registerUserValidator = [
    body('nombre')
        .trim()
        .notEmpty().withMessage('El nombre es obligatorio')
        .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),

    body('email')
        .trim().toLowerCase()
        .notEmpty().withMessage('El correo electrónico es obligatorio')
        .isLength({ max: 150 }).withMessage('El correo electrónico no tiene un formato válido')
        .isEmail().withMessage('El correo electrónico no tiene un formato válido'),

    body('password')
        .notEmpty().withMessage('La contraseña es obligatoria')
        .matches(EXPRESION_CLAVE).withMessage('La contraseña debe tener entre 8 y 72 caracteres, con al menos una letra y un número'),

    body('confirmacion')
        .notEmpty().withMessage('Repite la contraseña')
        .custom((valor, { req }) => valor === req.body.password).withMessage('Las contraseñas no coinciden')
];

const loginUserValidator = [
    body('email')
        .trim().toLowerCase()
        .notEmpty().withMessage('El correo electrónico es obligatorio')
        .isEmail().withMessage('El correo electrónico no tiene un formato válido'),

    body('password')
        .notEmpty().withMessage('La contraseña es obligatoria')
];

module.exports = { registerUserValidator, loginUserValidator };
