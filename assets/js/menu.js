(function($) {
    $(function() {
        var $contenedor = $("#menu__");
        if ($contenedor.length === 0) {
            return;
        }
        var base = $contenedor.attr("data-base") || "";
        var enlaces = [
            { href: "azimut/azimut.html", icono: "fas fa-map-marker-alt", texto: "Azimut Distancia" },
            { href: "coordenada/coordenadaPunto.html", icono: "fas fa-map-marked-alt", texto: "Coordenada de un punto" },
            { href: "recta/interseccionRectas.html", icono: "fas fa-chart-line", texto: "Intersección de Rectas" },
            { href: "templado/templado.html", icono: "fas fa-layer-group", texto: "Templado" },
            { href: "tunel/tunel.html", icono: "fas fa-code-branch", texto: "Túnel Inter Cloto" },
            { href: "basic/basic_fx_880p.html", icono: "fas fa-code", texto: "BASIC fx-880P" }
        ];
        var items = $.map(enlaces, function(enlace) {
            return '<li><a href="' + base + enlace.href + '"><i class="' + enlace.icono + '" aria-hidden="true"></i> ' + enlace.texto + '</a></li>';
        }).join("");
        if (base !== "") {
            items += '<li><a href="' + base + 'index.html">Men&uacute;</a></li>';
        }
        var menu = '<div class="menu-wrap">' +
            '<input type="checkbox" class="toggler" aria-label="Abrir menú">' +
            '<div class="hamburger" aria-hidden="true"><div></div></div>' +
            '<div class="menu"><div><div><ul>' + items + '</ul></div></div></div>' +
            '</div>';
        $contenedor.html(menu);
    });
})(jQuery);
