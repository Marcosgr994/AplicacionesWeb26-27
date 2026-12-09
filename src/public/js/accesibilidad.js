var CLAVE_ACCESIBILIDAD = 'aw_accesibilidad';
var TEMAS = ['theme-default', 'theme-dark', 'theme-high-contrast', 'theme-colorblind'];
var FUENTES = ['font-normal', 'font-large', 'font-xlarge'];

function leerPreferencias() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_ACCESIBILIDAD)) || {};
    } catch (e) {
        return {};
    }
}

function aplicarPreferencias(prefs) {
    var raiz = document.documentElement;
    TEMAS.concat(FUENTES).forEach(function (clase) { raiz.classList.remove(clase); });
    raiz.classList.add(prefs.theme || 'theme-default');
    raiz.classList.add(prefs.fontSize || 'font-normal');
}

function guardarPreferencias(prefs) {
    try {
        localStorage.setItem(CLAVE_ACCESIBILIDAD, JSON.stringify(prefs));
        return true;
    } catch (e) {
        return false;
    }
}

$(function () {
    var prefs = leerPreferencias();
    $('#themeSelect').val(prefs.theme || 'theme-default');
    $('#fontSizeSelect').val(prefs.fontSize || 'font-normal');

    function alCambiar() {
        var nuevas = { theme: $('#themeSelect').val(), fontSize: $('#fontSizeSelect').val() };
        aplicarPreferencias(nuevas);
        $('#accesibilidadStatus').text(guardarPreferencias(nuevas)
            ? 'Preferencias guardadas en este navegador'
            : 'Se aplican, pero el navegador no permite guardarlas');
    }

    $('#themeSelect, #fontSizeSelect').on('change', alCambiar);

    $('#btnRestablecerAccesibilidad').on('click', function () {
        $('#themeSelect').val('theme-default');
        $('#fontSizeSelect').val('font-normal');
        try {
            localStorage.removeItem(CLAVE_ACCESIBILIDAD);
        } catch (e) {
            console.warn('No se pudieron borrar las preferencias:', e);
        }
        aplicarPreferencias({});
        $('#accesibilidadStatus').text('Preferencias restablecidas');
    });

    $('#modalAccesibilidad').on('shown.bs.modal', function () {
        $('#themeSelect').trigger('focus');
    });

    $(document).on('keydown', function (evento) {
        if (evento.altKey && !evento.ctrlKey && (evento.key === 'a' || evento.key === 'A')) {
            evento.preventDefault();
            bootstrap.Modal.getOrCreateInstance(document.getElementById('modalAccesibilidad')).show();
        }
    });
});
