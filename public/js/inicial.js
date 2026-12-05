(function () {
    var CLAVE = "aw.accesibilidad";
    var porDefecto = { tema: "sistema", fuente: "normal", contraste: "normal" };

    function leer() {
        var guardado = {};
        try {
            guardado = JSON.parse(localStorage.getItem(CLAVE)) || {};
        } catch (error) {
            guardado = {};
        }
        var preferencias = {};
        Object.keys(porDefecto).forEach(function (clave) {
            preferencias[clave] = typeof guardado[clave] === "string" ? guardado[clave] : porDefecto[clave];
        });
        return preferencias;
    }

    function aplicar(preferencias) {
        var raiz = document.documentElement;
        var oscuroSistema = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        var oscuro = preferencias.tema === "oscuro" || (preferencias.tema === "sistema" && oscuroSistema);
        var fijar = function (atributo, valor) {
            if (valor) raiz.setAttribute(atributo, valor); else raiz.removeAttribute(atributo);
        };
        fijar("data-tema", oscuro ? "oscuro" : "");
        fijar("data-fuente", ["pequena", "grande", "muy-grande"].indexOf(preferencias.fuente) >= 0 ? preferencias.fuente : "");
        fijar("data-contraste", preferencias.contraste === "alto" ? "alto" : "");
    }

    function guardar(preferencias) {
        try {
            localStorage.setItem(CLAVE, JSON.stringify(preferencias));
        } catch (error) {
            return false;
        }
        return true;
    }

    function borrar() {
        try {
            localStorage.removeItem(CLAVE);
        } catch (error) {
            return false;
        }
        return true;
    }

    window.AW_ACCESIBILIDAD = { leer: leer, aplicar: aplicar, guardar: guardar, borrar: borrar, porDefecto: porDefecto };

    document.documentElement.classList.add("js");
    aplicar(leer());

    if (window.matchMedia) {
        var cambio = function () { aplicar(leer()); };
        var consulta = window.matchMedia("(prefers-color-scheme: dark)");
        if (consulta.addEventListener) consulta.addEventListener("change", cambio);
    }
})();
