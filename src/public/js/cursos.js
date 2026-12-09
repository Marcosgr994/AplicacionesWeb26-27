$(function () {
    var $listado = $('#listadoCursos');
    if ($listado.length === 0) return;

    var $items = $listado.children('.curso-item');

    function normalizar(texto) {
        return String(texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    }

    function aplicar() {
        var buscado = normalizar($('#buscarCurso').val()).trim();
        var soloConPlazas = $('#soloConPlazas').is(':checked');
        var orden = $('#ordenarCursos').val() || 'nombre';
        var visibles = 0;

        var ordenados = $items.get().sort(function (a, b) {
            var $a = $(a), $b = $(b);
            if (orden === 'fecha') return String($a.data('fecha')).localeCompare(String($b.data('fecha')));
            if (orden === 'plazas') return Number($b.data('libres')) - Number($a.data('libres'));
            return 0;
        });
        if (orden === 'nombre') ordenados = $items.get();
        $listado.append(ordenados);

        $items.each(function () {
            var $item = $(this);
            var coincide = normalizar($item.data('nombre')).indexOf(buscado) !== -1 &&
                (!soloConPlazas || Number($item.data('libres')) > 0);
            $item.toggleClass('d-none', !coincide);
            if (coincide) visibles++;
        });

        $('#sinResultados').toggleClass('d-none', visibles > 0);
        var disponible = $('#tituloCursos').length > 0;
        var unidad = visibles === 1 ? 'curso' : 'cursos';
        $('#contadorCursos').text(visibles + ' ' + unidad + (disponible ? (visibles === 1 ? ' disponible' : ' disponibles') : ''));
    }

    $('#buscarCurso').on('input', aplicar);
    $('#ordenarCursos, #soloConPlazas').on('change', aplicar);
});
