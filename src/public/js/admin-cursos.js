$(function () {
    var $modal = $('#modalCurso');
    var modal = bootstrap.Modal.getOrCreateInstance($modal[0]);
    var $form = $('#formCurso');
    var campos = ['nombre', 'descripcion', 'id_docente', 'id_aula', 'fecha_inicio', 'fecha_fin', 'horario', 'plazas', 'imagen', 'estado'];

    function limpiarErrores() {
        $form.find('.is-invalid').removeClass('is-invalid');
        $form.find('.invalid-feedback').text('');
        $('#errorFormCurso').addClass('d-none').text('');
    }

    function abrir(curso) {
        limpiarErrores();
        $('#idCurso').val(curso ? curso.id_curso : '');
        $('#modalCursoLabel').text(curso ? 'Editar curso' : 'Nuevo curso');
        campos.forEach(function (campo) {
            var valor = curso ? curso[campo] : '';
            if (campo === 'estado' && !curso) valor = 'activo';
            $('#' + campo).val(valor === null || valor === undefined ? '' : valor);
        });
        modal.show();
    }

    $('#btnNuevoCurso').on('click', function () { abrir(null); });

    $(document).on('click', '.btn-editar-curso', function () {
        abrir($(this).data('curso'));
    });

    $form.on('input change', '.is-invalid', function () {
        $(this).removeClass('is-invalid').siblings('.invalid-feedback').text('');
    });

    $modal.on('shown.bs.modal', function () { $('#nombre').trigger('focus'); });

    $form.on('submit', function (evento) {
        evento.preventDefault();
        limpiarErrores();

        var id = $('#idCurso').val();
        var datos = {};
        campos.forEach(function (campo) { datos[campo] = $('#' + campo).val(); });

        $('#btnGuardarCurso').prop('disabled', true);
        $.ajax({
            url: id ? '/admin/cursos/editar/' + id : '/admin/cursos/crear',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(datos),
            dataType: 'json',
            success: function (respuesta) {
                modal.hide();
                recargarConAviso(respuesta.message);
            },
            error: function (xhr) {
                $('#btnGuardarCurso').prop('disabled', false);
                var respuesta = xhr.responseJSON || {};
                var errores = respuesta.errors || {};
                var hayCampo = false;

                Object.keys(errores).forEach(function (campo) {
                    var $campo = $('#' + campo);
                    if ($campo.length) {
                        $campo.addClass('is-invalid');
                        $campo.siblings('.invalid-feedback').text(errores[campo]);
                        hayCampo = true;
                    }
                });

                if (hayCampo) {
                    $form.find('.is-invalid').first().trigger('focus');
                } else {
                    $('#errorFormCurso').removeClass('d-none').text(mensajeDeError(xhr, 'No se pudo guardar el curso'));
                }
            }
        });
    });

    $(document).on('click', '.btn-eliminar-curso', function () {
        var id = $(this).data('id-curso');
        var nombre = $(this).data('nombre-curso');

        confirmar('Eliminar curso', '¿Seguro que quieres eliminar "' + nombre + '"? Esta acción no se puede deshacer.', 'Eliminar', function () {
            $.ajax({
                url: '/admin/cursos/eliminar/' + id,
                type: 'POST',
                dataType: 'json',
                success: function (respuesta) {
                    recargarConAviso(respuesta.message);
                },
                error: function (xhr) {
                    mostrarToast(mensajeDeError(xhr, 'No se pudo eliminar el curso'), 'error');
                }
            });
        });
    });
});
