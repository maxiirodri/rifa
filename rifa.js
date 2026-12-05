// ----- Configuración general -----
const TELEFONO = "5492477337784";   // Tu número con código de país, sin + ni espacios

// ----- Datos de cada rifa -----
const rifas = {
    equipo1: {
        nombre: "POCO F8 ULTRA",
        imagen: "img/poco.JPEG",
        video: "",
        total: 200,
        precio: 5000,                     // precio por número en pesos
        comprados: [3, 7, 15]
    },
    equipo2: {
        nombre: "PC GAMER ENTRADA",
        imagen: "img/pc.JPEG",
        video: "",
        total: 250,
        precio: 3000,
        comprados: [1, 10, 25]
    }
};

// ----- Detectar qué rifa mostrar según el link -----
const parametros = new URLSearchParams(window.location.search);
const rifa = rifas[parametros.get("rifa")];

// ----- Elementos del DOM -----
const tituloPagina = document.getElementById("titulo-pagina");
const imagen = document.getElementById("imagen");
const titulo = document.getElementById("titulo");
const contenido = document.getElementById("contenido");
const precioInfo = document.getElementById("precio-info");
const quedan = document.getElementById("quedan");
const barra = document.getElementById("barra");
const contenedor = document.getElementById("numeros");
const resumen = document.getElementById("resumen");
const inputNombre = document.getElementById("nombre");
const botonConfirmar = document.getElementById("confirmar");

const botonAmpliar = document.getElementById("ampliar");
const enlaceVideo = document.getElementById("video");
const visor = document.getElementById("visor");
const visorImg = document.getElementById("visor-img");

// Números elegidos por la persona
const elegidos = [];

// Formato de dinero: $ 2.000
const formatoPesos = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
});

if (!rifa) {
    titulo.textContent = "Rifa no encontrada";
    contenido.hidden = true;
} else {
    iniciarRifa();
}

function iniciarRifa() {
    document.title = "Rifando - " + rifa.nombre;
    tituloPagina.textContent = rifa.nombre;
    enlaceVideo.href = rifa.video;
    enlaceVideo.hidden = false;
    imagen.src = rifa.imagen;
    imagen.alt = rifa.nombre;
    titulo.textContent = rifa.nombre;

    precioInfo.textContent = "Precio por número: " + formatoPesos.format(rifa.precio);

    // Cuántos quedan y barra de progreso
    const disponibles = rifa.total - rifa.comprados.length;
    const porcentajeVendido = (rifa.comprados.length / rifa.total) * 100;
    quedan.textContent = `Quedan ${disponibles} de ${rifa.total} números`;
    barra.style.width = porcentajeVendido + "%";

    // Crear los números con un for
    for (let i = 1; i <= rifa.total; i++) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = i;
        boton.classList.add("numero");

        if (rifa.comprados.includes(i)) {
            boton.classList.add("comprado");
            boton.disabled = true;
        } else {
            boton.addEventListener("click", () => alternarNumero(i, boton));
        }

        contenedor.appendChild(boton);
    }
}

// ----- Elegir / quitar un número -----
function alternarNumero(numero, boton) {
    const posicion = elegidos.indexOf(numero);

    if (posicion === -1) {
        elegidos.push(numero);
        boton.classList.add("elegido");
        boton.setAttribute("aria-pressed", "true");
    } else {
        elegidos.splice(posicion, 1);
        boton.classList.remove("elegido");
        boton.setAttribute("aria-pressed", "false");
    }

    actualizarResumen();
}

function calcularTotal() {
    return elegidos.length * rifa.precio;
}

function actualizarResumen() {
    elegidos.sort((a, b) => a - b);

    if (elegidos.length === 0) {
        resumen.textContent = "No elegiste ningún número todavía.";
    } else {
        const cantidad = elegidos.length;
        resumen.textContent =
            `Números elegidos: ${elegidos.join(", ")} ` +
            `(${cantidad} ${cantidad === 1 ? "número" : "números"} = ${formatoPesos.format(calcularTotal())})`;
    }

    actualizarBoton();
}

// El botón se habilita solo con al menos un número y un nombre
function actualizarBoton() {
    const hayNombre = inputNombre.value.trim() !== "";
    botonConfirmar.disabled = !(elegidos.length > 0 && hayNombre);
}

inputNombre.addEventListener("input", actualizarBoton);

// ----- Confirmar: abrir WhatsApp con el mensaje -----
botonConfirmar.addEventListener("click", () => {
    const nombre = inputNombre.value.trim();
    if (elegidos.length === 0 || nombre === "") return;

    const mensaje =
        `Hola! Soy ${nombre}. Quiero participar en la rifa del ${rifa.nombre}. ` +
        `Números: ${elegidos.join(", ")}. ` +
        `Total: ${formatoPesos.format(calcularTotal())}.`;

    const url = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, "_blank");
});




// ----- Imagen ampliada -----
botonAmpliar.addEventListener("click", () => {
    if (!rifa) return;
    visorImg.src = imagen.src;
    visorImg.alt = imagen.alt;
    visor.showModal();
});

// Tocar cualquier parte que no sea la imagen (fondo o botón ✕) cierra el visor
visor.addEventListener("click", (e) => {
    if (e.target !== visorImg) visor.close();
});
