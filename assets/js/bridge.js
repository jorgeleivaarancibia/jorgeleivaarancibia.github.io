var ID_AZIMUT = 1;
var ID_COORDENADA = 2;
var ID_RECTA = 3;
var ID_TEMPLADO = 4;
var ID_TUNEL = 5;

$(document).ready(function() {
    obtenerSesion();
});

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function() {
        var rutaServiceWorker = $('meta[name="service-worker"]').attr("content") || "serviceWorker.js";
        navigator.serviceWorker
            .register(rutaServiceWorker)
            .catch(function(error) {
                console.log("service worker not registered", error);
            });
    });
}

function camposValidos(ids, rangos) {
    var valido = true;
    var mensaje = '';
    $.each(ids, function(indice, id) {
        var valor = $("#" + id).val();
        var numero = Number(valor);
        if (valor === undefined || $.trim(String(valor)) === '' || !isFinite(numero)) {
            valido = false;
            mensaje = 'Ingrese valores numéricos válidos en todos los campos.';
            return false;
        }
    });
    if (valido && rangos) {
        $.each(rangos, function(id, limite) {
            var valor = Number($("#" + id).val());
            if (valor < limite[0] || valor > limite[1]) {
                valido = false;
                mensaje = id.toUpperCase() + ' debe estar entre ' + limite[0] + ' y ' + limite[1] + '.';
                return false;
            }
        });
    }
    if (!valido) {
        mostrarError(mensaje);
    }
    return valido;
}

function mostrarError(mensaje) {
    var $error = $("#mensajeError");
    if ($error.length === 0) {
        $error = $('<div id="mensajeError" class="mensaje-error" role="alert"></div>');
        $("form").first().before($error);
    }
    $error.text(mensaje).removeClass("hide");
    scrollA("mensajeError");
}

function limpiarError() {
    $("#mensajeError").addClass("hide").text("");
}

var parametrosAzimut = {
    N1: 0,
    E1: 0,
    N2: 0,
    E2: 0,
    azimut: 0,
    distancia: 0
};

var parametrosInterseccionRecta = {
    n1: 0,
    e1: 0,
    az1: 0,
    n2: 0,
    e2: 0,
    az2: 0,
    este: 0,
    norte: 0,
    diferenciaPunto1: 0,
    diferenciaPunto2: 0,
    mensaje: ''
};

var parametrosTunelInterCloto = {
    n1: 0,
    e1: 0,
    z1: 0,
    az1: 0,
    k1: 0,
    n: 0,
    e: 0,
    z: 0, 
    c: 0,
    k: 0,
    d: 0,
    h: 0,
    t: 0,
    r: 0
};

var parametrosCoordenadaPunto = {
    cota: false,
    nn: 0,
    ee: 0,
    cc: 0,
    hi: 0,
    az: 0,
    vz: 0,
    di: 0,
    hj: 0,
    n: 0,
    e: 0,
    c: 0
};

var parametrosTemplado = {
    ce: 0,
    hp1: 0,
    hp2: 0,
    aht1: 0,
    dht1: 0,
    avt1: 0,
    aht2: 0,
    dht2: 0,
    avt2: 0,
    vt: 0,
    gama: 0,
    vano: 0,
    vm: 0,
    ctgf: 0,
    aw: 0,
    ax: 0,
    bc: 0,
    bd: 0,
    ba: 0,
    crp: 0,
    bb: 0,
    azc: 0,
    fcr: 0,
    avcr: 0,
    dh2f: 0,
    corrige: false,
    angr: 0,
    corr: 0,
    tpf: 0

};

function calculoAzimut() {
    limpiarError();
    if (!camposValidos(["n1", "e1", "n2", "e2"])) {
        return false;
    }
    parametrosAzimut.N1 = Number($("#n1").val());
    parametrosAzimut.E1 = Number($("#e1").val());
    parametrosAzimut.N2 = Number($("#n2").val());
    parametrosAzimut.E2 = Number($("#e2").val());
    resultadoAzimut();
    $("#resultadoAzP1P2").text(parametrosAzimut.azimut);
    $("#resultadoDistancia").text(parametrosAzimut.distancia);
    guardarSesion();
    scrollA('resultadoAzimut');
}

function calculoRecta() {
    limpiarError();
    if (!camposValidos(["n1", "e1", "az1", "n2", "e2", "az2"], { az1: [0, 400], az2: [0, 400] })) {
        return false;
    }
    parametrosInterseccionRecta.n1 = Number($("#n1").val());
    parametrosInterseccionRecta.e1 = Number($("#e1").val());
    parametrosInterseccionRecta.az1 = Number($("#az1").val());
    parametrosInterseccionRecta.n2 = Number($("#n2").val());
    parametrosInterseccionRecta.e2 = Number($("#e2").val());
    parametrosInterseccionRecta.az2 = Number($("#az2").val());
    parametrosInterseccionRecta.mensaje = '';
    resultadoInterseccionDeRecta();
    if (parametrosInterseccionRecta.mensaje != '') {
        $("#resultadoNo").removeClass("hide");
        $("#resultadoInterseccionRecta").addClass("hide");
        $("#resultadoMensaje").text(parametrosInterseccionRecta.mensaje);
        scrollA('resultadoNo');
    } else {
        $("#resultadoInterseccionRecta").removeClass("hide");
        $("#resultadoNo").addClass("hide");
        $("#resultadoN").text(parametrosInterseccionRecta.norte);
        $("#resultadoE").text(parametrosInterseccionRecta.este);
        $("#resultadoD1").text(parametrosInterseccionRecta.diferenciaPunto1);
        $("#resultadoD2").text(parametrosInterseccionRecta.diferenciaPunto2);
        scrollA('resultadoInterseccionRecta');
    }
    guardarSesion();
}

function desplegarCalculoCota() {
    if ($("#ccota").is(":checked")) {
        $("#div_cest").removeClass("hide");
        $("#div_hi").removeClass("hide");
        $("#div_hj").removeClass("hide");
    } else {
        $("#div_cest").addClass("hide");
        $("#div_hi").addClass("hide");
        $("#div_hj").addClass("hide");
    }
}

function calculoCoordenada() {
    limpiarError();
    var ids = ["nest", "eest", "az", "vz", "di"];
    if ($("#ccota").is(":checked")) {
        ids = ids.concat(["cest", "hi", "hj"]);
    }
    if (!camposValidos(ids, { az: [0, 400] })) {
        return false;
    }
    parametrosCoordenadaPunto.cota = $("#ccota").is(":checked");
    parametrosCoordenadaPunto.nn = Number($("#nest").val());
    parametrosCoordenadaPunto.ee = Number($("#eest").val());
    parametrosCoordenadaPunto.az = Number($("#az").val());
    parametrosCoordenadaPunto.vz = Number($("#vz").val());
    parametrosCoordenadaPunto.di = Number($("#di").val());
    parametrosCoordenadaPunto.cc = parametrosCoordenadaPunto.cota ? Number($("#cest").val()) : 0;
    parametrosCoordenadaPunto.hi = parametrosCoordenadaPunto.cota ? Number($("#hi").val()) : 0;
    parametrosCoordenadaPunto.hj = parametrosCoordenadaPunto.cota ? Number($("#hj").val()) : 0;

    resultadoCoordenadaPunto();

    $("#resultadoN").text(parametrosCoordenadaPunto.n);
    $("#resultadoE").text(parametrosCoordenadaPunto.e);
    if (parametrosCoordenadaPunto.cota) {
        $("#resultadoCota").text(parametrosCoordenadaPunto.c);
        $("#tr_cota").removeClass("hide");
    } else {
        $("#tr_cota").addClass("hide");
    }
    scrollA('resultadoCoordenada');
    guardarSesion();
}

function calculoTemplado() {
    limpiarError();
    var ids = ["cest", "ap1", "ap2", "act1", "dht1", "avt1", "aht2", "dht2", "avt2", "vt"];
    if (!camposValidos(ids, { act1: [0, 400] })) {
        return false;
    }
    parametrosTemplado.ce = Number($("#cest").val());
    parametrosTemplado.hp1 = Number($("#ap1").val());
    parametrosTemplado.hp2 = Number($("#ap2").val());
    parametrosTemplado.aht1 = Number($("#act1").val());
    parametrosTemplado.dht1 = Number($("#dht1").val());
    parametrosTemplado.avt1 = Number($("#avt1").val());
    parametrosTemplado.aht2 = Number($("#aht2").val());
    parametrosTemplado.dht2 = Number($("#dht2").val());
    parametrosTemplado.avt2 = Number($("#avt2").val());
    parametrosTemplado.vt = Number($("#vt").val());

    resultadoGamaTemplado();

    $("#gama").text(parametrosTemplado.gama);
    $("#vano").text(parametrosTemplado.vano);
    $("#vm").val(parametrosTemplado.vm);
    $("#ctgf").val(parametrosTemplado.ctgf);

    $("#calculoTemplado").addClass("hide");
    $("#resultadoTemplado").removeClass("hide");
    $("#temperaturaTemplado").removeClass("hide");

    scrollA('resultadoTemplado');
    guardarSesion();
}

function continuarTemplado() {
    limpiarError();
    var ids = ["temperaturaInicio", "temperaturaTermino", "flechaInicio", "flechaTermino", "temperaturaReal", "creep"];
    if (!camposValidos(ids)) {
        return false;
    }
    parametrosTemplado.aw = Number($("#temperaturaInicio").val());
    parametrosTemplado.ax = Number($("#temperaturaTermino").val());
    parametrosTemplado.bc = Number($("#flechaInicio").val());
    parametrosTemplado.bd = Number($("#flechaTermino").val());
    parametrosTemplado.ba = Number($("#temperaturaReal").val());
    parametrosTemplado.crp = Number($("#creep").val());

    resultadoTempladoCorregido();

    $("#resultadoTemperatura").text(parametrosTemplado.bb);
    $("#resultadoCatenaria").text(parametrosTemplado.azc);
    $("#resultadoFlecha").text(parametrosTemplado.fcr);
    $("#resultadoAngulo").text(parametrosTemplado.avcr);
    $("#dh2f").val(parametrosTemplado.dh2f);

    $("#resultadoTemplado").addClass("hide");
    $("#temperaturaTemplado").addClass("hide");
    $("#corrigeTemplado").removeClass("hide");
    $("#resultadoTemperaturaTrabajo").removeClass("hide");

    scrollA('corrigeTemplado');
    guardarSesion();
}

function siCorrigeTemplado() {
    $("#corrige_titulo").addClass("hide");
    $("#corrige_botones").addClass("hide");
    $("#corrige_angr").removeClass("hide");
    $("#corregir_accion").removeClass("hide");
}

function noCorrige() {
    $("#cambioTemperatura").removeClass("hide");
    $("#resultadoTemperaturaTrabajo").addClass("hide");
    $("#corrigeTemplado").addClass("hide");
}

function siCambioTemperatura() {
    $("#cambioTemperatura").addClass("hide");
    $("#resultadoCorreccionTemplado").addClass("hide");
    $("#calculoTemplado").removeClass("hide");
}

function noCambioTemperatura() {
    $("#cambioTemperatura").addClass("hide");
    $("#resultadoCorreccionTemplado").addClass("hide");
    $("#resultadoTemplado").removeClass("hide");
    $("#temperaturaTemplado").removeClass("hide");
}

function corregirTemplado() {
    limpiarError();
    if (!camposValidos(["angr"], { angr: [0, 400] })) {
        return false;
    }
    parametrosTemplado.angr = Number($("#angr").val());

    resultadoTempladoCambioTemperatura();

    $("#resultadoCorreccion").text(parametrosTemplado.corr);
    $("#resultadoPorcentaje").text(parametrosTemplado.tpf);

    $("#resultadoTemperaturaTrabajo").addClass("hide");
    $("#corrigeTemplado").addClass("hide");
    $("#resultadoCorreccionTemplado").removeClass("hide");
    $("#cambioTemperatura").removeClass("hide");
    $("#corrige_titulo").removeClass("hide");
    $("#corrige_botones").removeClass("hide");
    $("#corrige_angr").addClass("hide");
    $("#corregir_accion").addClass("hide");

    guardarSesion();
}

function calculoTunel() {
    limpiarError();
    if (!camposValidos(["n1", "e1", "az1", "k1", "n", "e"], { az1: [0, 400] })) {
        return false;
    }
    if (Number($("#n1").val()) === Number($("#n").val()) && Number($("#e1").val()) === Number($("#e").val())) {
        mostrarError('El punto de partida y el punto a calcular deben ser distintos.');
        return false;
    }
    parametrosTunelInterCloto.n1 = Number($("#n1").val());
    parametrosTunelInterCloto.e1 = Number($("#e1").val());
    parametrosTunelInterCloto.az1 = Number($("#az1").val());
    parametrosTunelInterCloto.k1 = Number($("#k1").val());
    parametrosTunelInterCloto.n = Number($("#n").val());
    parametrosTunelInterCloto.e = Number($("#e").val());

    resultadoTunelInterCloto();

    $("#resultadoKM").text(parametrosTunelInterCloto.k);
    $("#resultadoDist").text(parametrosTunelInterCloto.d);
    guardarSesion();
}


function resultadoAzimut() {
    
     var j = (parametrosAzimut.N2 - parametrosAzimut.N1);
     var k = (parametrosAzimut.E2 - parametrosAzimut.E1);
     var l = Math.sqrt(j*j + k*k);
     var sqnk = 1;

     if (k < 0) {
        sqnk = -1;
     }

     var m = 0;
     if (j === 0) {
        m = 100*sqnk
     }

     if (m < 0) {
        m = m + 400;
     } else {
         m = convertirSexagesimalACentesimal(toDegree(Math.atan(k/j)));
     }

     if (j < 0) {
        m = m + 200;
     }

     if (m < 0) {
        m = m + 400
     }

     var azimut = round(m, 4);
     var distancia = round(l, 3);
      parametrosAzimut.azimut = azimut;
      parametrosAzimut.distancia = distancia;
}


function resultadoInterseccionDeRecta() {
    var a1 = 0;
    var a2 = 0;
    var aa = 0;
    var e = 0;
    var n = 0;
    var d1 = 0;
    var d2 = 0;

    var az1 = parametrosInterseccionRecta.az1;
    var n1 = parametrosInterseccionRecta.n1;
    var e1 = parametrosInterseccionRecta.e1;

    var az2 = parametrosInterseccionRecta.az2;
    var n2 = parametrosInterseccionRecta.n2;
    var e2 = parametrosInterseccionRecta.e2;

    if (az1 == 0 || az1 == 200) {
        a1 = 1e+09;
    } else if (az1 == 100 || az1 == 300) {
        a1 = 1e-09;
    } else {
        var az1Radian = convertirCentesimalASexagesimalRadian(az1);
        a1 = 1/Math.tan(az1Radian);
    }

    if (az2 === 0 || az2 === 200) {
        a2 = 1e+09;
    } else if (az2 === 100 || az2 === 300) {
        a2 = 1e-09;
    } else {
        var az2Radian = convertirCentesimalASexagesimalRadian(az2);
        a2 = 1/Math.tan(az2Radian);
    }

    aa = a1 - a2;

    if (aa === 0) {
        parametrosInterseccionRecta.mensaje = "No se intersectan";
    } else {
        e = (n2 - n1 + a1 * e1 - a2 * e2)/aa;
        n = (n1 + (e - e1) * a1);
        d1 = Math.sqrt(Math.pow((n1 - n), 2) + Math.pow((e1 - e), 2));
        d2 = Math.sqrt(Math.pow((n2 - n), 2) + Math.pow((e2 - e), 2));
        parametrosInterseccionRecta.este = (round(e, 4));
        parametrosInterseccionRecta.norte = (round(n, 4));
        parametrosInterseccionRecta.diferenciaPunto1 = (round(d1, 4));
        parametrosInterseccionRecta.diferenciaPunto2 = (round(d2, 4));  
    }

}

function resultadoTunelInterCloto() {
    var e = parametrosTunelInterCloto.e;
    var e1 = parametrosTunelInterCloto.e1;
    var n = parametrosTunelInterCloto.n;
    var n1 = parametrosTunelInterCloto.n1;
    var az1 = parametrosTunelInterCloto.az1;
    var k1 = parametrosTunelInterCloto.k1;

    var x = Math.hypot((e - e1), (n - n1));
    x = round(x, 3);

    var distanciaY = n - n1;
    var distanciaX = e - e1;

    var y = convertirSexagesimalACentesimal(toDegree(Math.atan(distanciaY/distanciaX)));
    y = round(y, 4);

    var a2 = 100 - y - az1;

    if (a2 < 0) {
        a2 = a2 + 400;
    }

    var a2Radian = convertirCentesimalASexagesimalRadian(a2);
    var k = x * Math.cos(a2Radian) + k1;
    var d = x * Math.sin(a2Radian);

    parametrosTunelInterCloto.k = round(k, 3);
    parametrosTunelInterCloto.d = round(d, 3);
    scrollA('resultadoTunel');

}

function resultadoCoordenadaPunto() {

    var vzRadian = convertirCentesimalASexagesimalRadian(parametrosCoordenadaPunto.vz);
    var azRadian = convertirCentesimalASexagesimalRadian(parametrosCoordenadaPunto.az);
    var dh = parametrosCoordenadaPunto.di * Math.sin(vzRadian);
    var n = parametrosCoordenadaPunto.nn + dh * Math.cos(azRadian);
    var e = parametrosCoordenadaPunto.ee + dh * Math.sin(azRadian);
    var c = parametrosCoordenadaPunto.cc + parametrosCoordenadaPunto.hi - parametrosCoordenadaPunto.hj + parametrosCoordenadaPunto.di * Math.cos(vzRadian);

    parametrosCoordenadaPunto.n = round(n, 3);
    parametrosCoordenadaPunto.e = round(e, 3);
    parametrosCoordenadaPunto.c = round(c, 3);

}

function resultadoGamaTemplado() {
    var gama = parametrosTemplado.aht2 - parametrosTemplado.aht1;
    var gamaRadian = convertirCentesimalASexagesimalRadian(gama);
    var grados = Math.cos(gamaRadian);
    var vano = Math.sqrt(Math.pow(parametrosTemplado.dht1, 2) + Math.pow(parametrosTemplado.dht2, 2) - (2*parametrosTemplado.dht1*parametrosTemplado.dht2*grados));
    parametrosTemplado.gama = gama;
    parametrosTemplado.vano = vano;

    var vm = vano * 0.5;
    var avt1Radian = convertirCentesimalASexagesimalRadian(parametrosTemplado.avt1);
    var dpt1 = (1/Math.tan(avt1Radian)) * parametrosTemplado.dht1;

    var avt2Radian = convertirCentesimalASexagesimalRadian(parametrosTemplado.avt2);
    var dpt2 = (1/Math.tan(avt2Radian)) * parametrosTemplado.dht2;

    var cct1 = parametrosTemplado.ce + dpt1;
    var cct2 = parametrosTemplado.ce + dpt2;
    var ctgf = (cct1 + cct2) * 0.5;

    parametrosTemplado.vm = vm;
    parametrosTemplado.ctgf = ctgf;

}

function resultadoTempladoCorregido() {
    var bb = parametrosTemplado.ba + parametrosTemplado.crp;
    var ftc = (parametrosTemplado.bd - parametrosTemplado.bc)/20;
    var dflt = bb - parametrosTemplado.aw;
    var ftr = parametrosTemplado.bc + (ftc*dflt);

    var beta = Math.acos((Math.pow(parametrosTemplado.dht2, 2) + Math.pow(parametrosTemplado.vano, 2) - Math.pow(parametrosTemplado.dht1,2))/(2 * parametrosTemplado.dht2 * parametrosTemplado.vano));
    var alfa = Math.acos((Math.pow(parametrosTemplado.dht1, 2) + Math.pow(parametrosTemplado.vano, 2) - Math.pow(parametrosTemplado.dht2,2))/(2 * parametrosTemplado.dht1 * parametrosTemplado.vano));
    var dh2f = Math.sqrt(Math.pow(parametrosTemplado.vm, 2) + Math.pow(parametrosTemplado.dht1, 2) - 2 * parametrosTemplado.vm * parametrosTemplado.dht1 * Math.cos(alfa));
    var delta = convertirSexagesimalACentesimal(toDegree(Math.acos((Math.pow(parametrosTemplado.dht1, 2) + Math.pow(dh2f, 2) - Math.pow(parametrosTemplado.vm, 2))/(2* parametrosTemplado.dht1 * dh2f))));

    var azc = parametrosTemplado.aht1 + delta;
    var fcr = Math.pow(parametrosTemplado.vano, 2) * ftr/Math.pow(parametrosTemplado.vt, 2);
    var ctfcr = parametrosTemplado.ctgf - fcr;
    var dnfcr = ctfcr - parametrosTemplado.ce;
    var dfv = parametrosTemplado.vt - parametrosTemplado.vano;

    var avcr = 100 - convertirSexagesimalACentesimal(toDegree(Math.atan(dnfcr/dh2f)));

    parametrosTemplado.bb = bb;
    parametrosTemplado.azc = azc;
    parametrosTemplado.fcr = fcr;
    parametrosTemplado.avcr = avcr;
    parametrosTemplado.dh2f = dh2f;
}

function resultadoTempladoCambioTemperatura() {
    var dang = parametrosTemplado.angr - parametrosTemplado.avcr;
    var dangRadian = convertirCentesimalASexagesimalRadian(dang);

    var corr = Math.tan(dangRadian) * parametrosTemplado.dh2f;
    var tpf = (corr/parametrosTemplado.fcr) * 100;
    parametrosTemplado.corr = corr;
    parametrosTemplado.tpf = tpf;
}

function convertirCentesimalASexagesimalRadian(angulo) {
    var anguloSexagesimalRadian = toRadians(360 * angulo/400);
    return anguloSexagesimalRadian;
}

function toRadians(degrees) {
  var pi = Math.PI;
  return degrees *pi/180;
}

function toDegree(radian) {
    return radian*180/Math.PI;
}

function round(value, decimals) {
    var factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
}

function convertirSexagesimalACentesimal(angulo) {
    return (400*angulo)/360;
}

function scrollA(idElemento) {
    $('html, body').animate({
        scrollTop: ($('#' + idElemento).offset().top)
    },500);
}

function guardarSesion() {

    var idFuncion = Number($("#idFuncion").val());
    switch (idFuncion) {
        case ID_AZIMUT:
            localStorage.setItem('p7.azimut', JSON.stringify(parametrosAzimut));
            break;
        case ID_COORDENADA:
            localStorage.setItem('p7.coordenada', JSON.stringify(parametrosCoordenadaPunto));
            break;
        case ID_RECTA:
            localStorage.setItem('p7.recta', JSON.stringify(parametrosInterseccionRecta));
            break;
        case ID_TEMPLADO:
            localStorage.setItem('p7.templado', JSON.stringify(parametrosTemplado));
            break;
        case ID_TUNEL:
            localStorage.setItem('p7.tunel', JSON.stringify(parametrosTunelInterCloto));
            break;
    }

}

function obtenerSesion() {
    var idFuncion = Number($("#idFuncion").val());
    var objetoSesion;
    switch (idFuncion) {
        case ID_AZIMUT:
                objetoSesion = localStorage.getItem('p7.azimut');
            if (objetoSesion != undefined && objetoSesion !== '') {
                parametrosAzimut = JSON.parse(objetoSesion);
                setFormularioAzimut();
            }
            break;
        case ID_COORDENADA:
            objetoSesion = localStorage.getItem('p7.coordenada');
            if (objetoSesion != undefined && objetoSesion !== '') {
                parametrosCoordenadaPunto = JSON.parse(objetoSesion);
                setFormularioCoordenadaPunto();
            }
            break;
        case ID_RECTA:
            objetoSesion = localStorage.getItem('p7.recta');
            if (objetoSesion != undefined && objetoSesion !== '') {
                parametrosInterseccionRecta = JSON.parse(objetoSesion);
                setFormularioRecta();
            }
            break;
        case ID_TEMPLADO:
            objetoSesion = localStorage.getItem('p7.templado');
            if (objetoSesion != undefined && objetoSesion !== '') {
                parametrosTemplado = JSON.parse(objetoSesion);
                setFormularioTemplado();
            }
            break;
        case ID_TUNEL:
            objetoSesion = localStorage.getItem('p7.tunel');
            if (objetoSesion != undefined && objetoSesion !== '') {
                parametrosTunelInterCloto = JSON.parse(objetoSesion);
                setFormularioTunel();
            }
            break;
    }
}

function setFormularioAzimut() {
    $("#n1").val(parametrosAzimut.N1);
    $("#e1").val(parametrosAzimut.E1);
    $("#n2").val(parametrosAzimut.N2);
    $("#e2").val(parametrosAzimut.E2);
    $("#resultadoAzP1P2").text(parametrosAzimut.azimut);
    $("#resultadoDistancia").text(parametrosAzimut.distancia);
}

function setFormularioCoordenadaPunto() {
    $("#nest").val(parametrosCoordenadaPunto.nn);
    $("#eest").val(parametrosCoordenadaPunto.ee);
    $("#az").val(parametrosCoordenadaPunto.az);
    $("#vz").val(parametrosCoordenadaPunto.vz);
    $("#di").val(parametrosCoordenadaPunto.di);
    $("#resultadoN").text(parametrosCoordenadaPunto.n);
    $("#resultadoE").text(parametrosCoordenadaPunto.e);
    if (parametrosCoordenadaPunto.cota != undefined && parametrosCoordenadaPunto.cota) {
        $("#ccota").prop("checked", true);
        desplegarCalculoCota();
        $("#cest").val(parametrosCoordenadaPunto.cc);
        $("#hi").val(parametrosCoordenadaPunto.hi);
        $("#hj").val(parametrosCoordenadaPunto.hj);
        $("#resultadoCota").text(parametrosCoordenadaPunto.c);
        $("#tr_cota").removeClass("hide");
    } else {
        $("#tr_cota").addClass("hide");
    }

}

function setFormularioRecta() {
    $("#n1").val(parametrosInterseccionRecta.n1);
    $("#e1").val(parametrosInterseccionRecta.e1);
    $("#az1").val(parametrosInterseccionRecta.az1);
    $("#n2").val(parametrosInterseccionRecta.n2);
    $("#e2").val(parametrosInterseccionRecta.e2);
    $("#az2").val(parametrosInterseccionRecta.az2);
    $("#resultadoN").text(parametrosInterseccionRecta.norte);
    $("#resultadoE").text(parametrosInterseccionRecta.este);
    $("#resultadoD1").text(parametrosInterseccionRecta.diferenciaPunto1);
    $("#resultadoD2").text(parametrosInterseccionRecta.diferenciaPunto2);
    $("#resultadoMensaje").text(parametrosInterseccionRecta.mensaje);
}

function setFormularioTunel() {
    $("#n1").val(parametrosTunelInterCloto.n1);
    $("#e1").val(parametrosTunelInterCloto.e1);
    $("#az1").val(parametrosTunelInterCloto.az1);
    $("#k1").val(parametrosTunelInterCloto.k1);
    $("#n").val(parametrosTunelInterCloto.n);
    $("#e").val(parametrosTunelInterCloto.e);
    $("#resultadoKM").text(parametrosTunelInterCloto.k);
    $("#resultadoDist").text(parametrosTunelInterCloto.d);

}

function setFormularioTemplado() {
    $("#cest").val(parametrosTemplado.ce);
    $("#ap1").val(parametrosTemplado.hp1);
    $("#ap2").val(parametrosTemplado.hp2);
    $("#act1").val(parametrosTemplado.aht1);
    $("#dht1").val(parametrosTemplado.dht1);
    $("#avt1").val(parametrosTemplado.avt1);
    $("#aht2").val(parametrosTemplado.aht2);
    $("#dht2").val(parametrosTemplado.dht2);
    $("#avt2").val(parametrosTemplado.avt2);
    $("#vt").val(parametrosTemplado.vt);

    $("#temperaturaInicio").val(parametrosTemplado.aw);
    $("#temperaturaTermino").val(parametrosTemplado.ax);
    $("#flechaInicio").val(parametrosTemplado.bc);
    $("#flechaTermino").val(parametrosTemplado.bd);
    $("#temperaturaReal").val(parametrosTemplado.ba);
    $("#creep").val(parametrosTemplado.crp);
    $("#angr").val(parametrosTemplado.angr);


}