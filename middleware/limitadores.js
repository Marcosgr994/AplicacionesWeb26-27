import rateLimit from "express-rate-limit";

function responderDemasiadasPeticiones(req, res) {
    res.status(429).json({ error: "Demasiados intentos. Inténtalo de nuevo en unos minutos" });
}

export const limitarLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    skipSuccessfulRequests: true,
    handler: responderDemasiadasPeticiones
});

export const limitarRegistro = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 20,
    handler: responderDemasiadasPeticiones
});
