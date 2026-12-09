$(function () {
    $(document).on('click', '.btn-matricular', function () {
        var $boton = $(this);
        var idCurso = $boton.data('id-curso');
        $boton.prop('disabled', true);

        $.ajax({
            url: '/matriculas/nueva',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ idCurso: idCurso }),
            dataType: 'json',
            success: function (respuesta) {
                recargarConAviso(respuesta.message + ': ' + $boton.data('nombre-curso'));
            },
            error: function (xhr) {
                $boton.prop('disabled', false);
                if (xhr.status === 401) {
                    window.location.href = '/login?siguiente=' + encodeURIComponent(window.location.pathname);
                    return;
                }
                mostrarToast(mensajeDeError(xhr, 'No se pudo registrar la matrícula'), 'error');
            }
        });
    });

    $(document).on('click', '.btn-cancelar-matricula', function () {
        var idMatricula = $(this).data('id-matricula');
        var nombre = $(this).data('nombre-curso');

        confirmar('Cancelar matrícula', '¿Seguro que quieres cancelar la matrícula en "' + nombre + '"?', 'Cancelar matrícula', function () {
            $.ajax({
                url: '/matriculas/cancelar/' + idMatricula,
                type: 'POST',
                dataType: 'json',
                success: function (respuesta) {
                    recargarConAviso(respuesta.message);
                },
                error: function (xhr) {
                    mostrarToast(mensajeDeError(xhr, 'No se pudo cancelar la matrícula'), 'error');
                }
            });
        });
    });
});
