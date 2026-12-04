const staticP7 = "P7-V8";
const base = self.registration.scope.replace(/\/$/, "");
const assets = [
    base + "/",
    base + "/index.html",
    base + "/manifest.json",
    base + "/assets/css/main.css",
    base + "/assets/css/menu.css",
    base + "/assets/css/basic.css",
    base + "/assets/css/font-raro.css",
    base + "/assets/css/all.min.css",
    base + "/assets/js/bridge.js",
    base + "/assets/js/menu.js",
    base + "/assets/js/main.js",
    base + "/assets/js/jquery.min.js",
    base + "/assets/js/util.js",
    base + "/assets/js/skel.min.js",
    base + "/azimut/azimut.html",
    base + "/coordenada/coordenadaPunto.html",
    base + "/recta/interseccionRectas.html",
    base + "/templado/templado.html",
    base + "/tunel/tunel.html",
    base + "/basic/basic_fx_880p.html",
    base + "/images/pic01.jpg",
    base + "/images/pic02.jpg",
    base + "/assets/img/icono_48.png",
    base + "/assets/img/icono_72.png",
    base + "/assets/img/icono_96.png",
    base + "/assets/img/icono_144.png",
    base + "/assets/webfonts/fa-brands-400.eot",
    base + "/assets/webfonts/fa-brands-400.svg",
    base + "/assets/webfonts/fa-brands-400.ttf",
    base + "/assets/webfonts/fa-brands-400.woff",
    base + "/assets/webfonts/fa-brands-400.woff2",
    base + "/assets/webfonts/fa-regular-400.eot",
    base + "/assets/webfonts/fa-regular-400.svg",
    base + "/assets/webfonts/fa-regular-400.ttf",
    base + "/assets/webfonts/fa-regular-400.woff",
    base + "/assets/webfonts/fa-regular-400.woff2",
    base + "/assets/webfonts/fa-solid-900.eot",
    base + "/assets/webfonts/fa-solid-900.svg",
    base + "/assets/webfonts/fa-solid-900.ttf",
    base + "/assets/webfonts/fa-solid-900.woff",
    base + "/assets/webfonts/fa-solid-900.woff2",
    base + "/assets/webfonts/ZKwULyCG95tk6mOqHQfRBCEAvth_LlrfE80CYdSH47w.woff2",
    base + "/assets/webfonts/-_Ctzj9b56b8RgXW8FArifk_vArhqVIZ0nv9q090hN8.woff2",
    base + "/assets/webfonts/WmVKXVcOuffP_qmCpFuyzSEAvth_LlrfE80CYdSH47w.woff2",
    base + "/assets/webfonts/JbtMzqLaYbbbCL9X6EvaI_k_vArhqVIZ0nv9q090hN8.woff2"
];

self.addEventListener("install", installEvent => {
    installEvent.waitUntil(
        caches.open(staticP7)
            .then(cache => cache.addAll(assets))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", activateEvent => {
    activateEvent.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(key => key !== staticP7).map(key => caches.delete(key))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", fetchEvent => {
    fetchEvent.respondWith(
        caches.match(fetchEvent.request).then(cached => cached || fetch(fetchEvent.request))
    );
});
