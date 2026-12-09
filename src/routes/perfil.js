const express = require('express');
const router = express.Router();

function requireAuth(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.redirect('/login?siguiente=' + encodeURIComponent(req.originalUrl));
    }
    next();
}

router.get('/perfil', requireAuth, (req, res) => {
    res.render('perfil', {
        title: 'Perfil',
        email: req.session.email
    });
});

module.exports = router;
