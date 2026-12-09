function mostrarToast(mensaje, tipo) {
    var clase = tipo === 'error' ? 'text-bg-danger' : 'text-bg-success';
    var $toast = $(
        '<div class="toast align-items-center border-0 ' + clase + '" role="status" aria-live="polite" aria-atomic="true">' +
            '<div class="d-flex">' +
                '<div class="toast-body"></div>' +
                '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>' +
            '</div>' +
        '</div>'
    );
    $toast.find('.toast-body').text(mensaje);
    $('#contenedorToasts').append($toast);
    var toast = new bootstrap.Toast($toast[0], { delay: 5000 });
    $toast.on('hidden.bs.toast', function () { $toast.remove(); });
    toast.show();
}

function mensajeDeError(xhr, porDefecto) {
    if (xhr.responseJSON && xhr.responseJSON.message) return xhr.responseJSON.message;
    return porDefecto || 'No se ha podido completar la operación';
}

function recargarConAviso(mensaje, tipo) {
    try {
        sessionStorage.setItem('aw_aviso', JSON.stringify({ mensaje: mensaje, tipo: tipo || 'exito' }));
    } catch (e) {
        console.warn('No se pudo guardar el aviso:', e);
    }
    window.location.reload();
}

function confirmar(titulo, mensaje, textoAceptar, alAceptar) {
    var $modal = $('#modalConfirmar');
    $('#modalConfirmarLabel').text(titulo);
    $('#modalConfirmarTexto').text(mensaje);
    $('#modalConfirmarAceptar').text(textoAceptar || 'Aceptar').off('click').on('click', function () {
        bootstrap.Modal.getOrCreateInstance($modal[0]).hide();
        alAceptar();
    });
    bootstrap.Modal.getOrCreateInstance($modal[0]).show();
}

$(function () {
    try {
        var guardado = sessionStorage.getItem('aw_aviso');
        if (guardado) {
            sessionStorage.removeItem('aw_aviso');
            var aviso = JSON.parse(guardado);
            mostrarToast(aviso.mensaje, aviso.tipo);
        }
    } catch (e) {
        console.warn('No se pudo leer el aviso:', e);
    }
});
