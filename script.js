

// =====================================
// SOLAR & ELÉCTRICO
// Visor interactivo de fotografías
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const visor = document.getElementById("visor");
    const imagenVisor = document.getElementById("imagen-visor");
    const cerrar = document.getElementById("cerrar");
    const anterior = document.getElementById("anterior");
    const siguiente = document.getElementById("siguiente");

    if (!visor || !imagenVisor || !cerrar ||
        !anterior || !siguiente) return;

    let imagenes = [];
    let indiceActual = 0;
    let inicioX = 0;
    let inicioY = 0;
    let imagenSeleccionada = null;
    let overflowAnterior = "";

    // MOSTRAR FOTOGRAFÍA

    function mostrarImagen() {

        const imagen = imagenes[indiceActual];

        if (!imagen) return;

        imagenVisor.src = imagen.src;
        imagenVisor.alt = imagen.alt;

        anterior.hidden = imagenes.length <= 1;
        siguiente.hidden = imagenes.length <= 1;

    }

    // ABRIR VISOR

    function abrirVisor(imagen) {

        const galeria = imagen.closest(".galeria");

        imagenes = Array.from(
            galeria.querySelectorAll("img")
        ).filter(img =>
            !img.hidden && img.naturalWidth > 0
        );

        indiceActual = imagenes.indexOf(imagen);

        if (indiceActual < 0) return;

        imagenSeleccionada = imagen;
        overflowAnterior = document.body.style.overflow;

        mostrarImagen();

        visor.classList.add("activo");
        visor.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        cerrar.focus();

    }

    // CERRAR VISOR

    function cerrarVisor() {

        visor.classList.remove("activo");

        if (imagenSeleccionada) {
            imagenSeleccionada.focus();
        }

        visor.setAttribute("aria-hidden", "true");

        document.body.style.overflow = overflowAnterior;

    }

    // FOTOGRAFÍA SIGUIENTE

    function siguienteImagen() {

        if (imagenes.length <= 1) return;

        indiceActual =
            (indiceActual + 1) % imagenes.length;

        mostrarImagen();

    }

    // FOTOGRAFÍA ANTERIOR

    function anteriorImagen() {

        if (imagenes.length <= 1) return;

        indiceActual =
            (indiceActual - 1 + imagenes.length)
            % imagenes.length;

        mostrarImagen();

    }

    // ACTIVAR TODAS LAS GALERÍAS

    document.querySelectorAll(".galeria img")
        .forEach(imagen => {

            imagen.tabIndex = 0;

            imagen.setAttribute("role", "button");

            imagen.addEventListener("click", () => {
                abrirVisor(imagen);
            });

            imagen.addEventListener("keydown", evento => {

                if (evento.key === "Enter" ||
                    evento.key === " ") {

                    evento.preventDefault();
                    abrirVisor(imagen);

                }

            });

            // Ocultar imágenes no disponibles

            function ocultarImagen() {
                imagen.hidden = true;
                imagen.style.display = "none";
            }

            imagen.addEventListener("error", ocultarImagen);

            if (imagen.complete &&
                imagen.naturalWidth === 0) {

                ocultarImagen();

            }

        });

    // BOTONES DEL VISOR

    cerrar.addEventListener("click", cerrarVisor);

    siguiente.addEventListener("click", siguienteImagen);

    anterior.addEventListener("click", anteriorImagen);

    // CERRAR AL PRESIONAR EL FONDO

    visor.addEventListener("click", evento => {

        if (evento.target === visor) {
            cerrarVisor();
        }

    });

    // CONTROL MEDIANTE TECLADO

    document.addEventListener("keydown", evento => {

        if (!visor.classList.contains("activo")) return;

        if (evento.key === "Escape") {
            cerrarVisor();
        }

        if (evento.key === "ArrowRight") {
            evento.preventDefault();
            siguienteImagen();
        }

        if (evento.key === "ArrowLeft") {
            evento.preventDefault();
            anteriorImagen();
        }

        // Mantener el foco dentro del visor

        if (evento.key === "Tab") {

            const botones = [
                cerrar, anterior, siguiente
            ].filter(boton => !boton.hidden);

            const primero = botones[0];
            const ultimo = botones[botones.length - 1];

            if (evento.shiftKey &&
                document.activeElement === primero) {

                evento.preventDefault();
                ultimo.focus();

            } else if (!evento.shiftKey &&
                       document.activeElement === ultimo) {

                evento.preventDefault();
                primero.focus();

            }

        }

    });

    // CONTROL TÁCTIL PARA CELULARES

    visor.addEventListener("touchstart", evento => {

        inicioX = evento.changedTouches[0].screenX;
        inicioY = evento.changedTouches[0].screenY;

    }, { passive: true });

    visor.addEventListener("touchend", evento => {

        const finalX = evento.changedTouches[0].screenX;
        const finalY = evento.changedTouches[0].screenY;

        const diferenciaX = inicioX - finalX;
        const diferenciaY = inicioY - finalY;

        if (Math.abs(diferenciaX) < 50 ||
            Math.abs(diferenciaX) < Math.abs(diferenciaY)) {
            return;
        }

        if (diferenciaX > 0) {
            siguienteImagen();
        } else {
            anteriorImagen();
        }

    }, { passive: true });

});
