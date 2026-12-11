// ===== 1. MENÚ MÓVIL (BURGER) =====
const botonMenu = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

if (botonMenu && navMenu) {
    botonMenu.addEventListener("click", () => {
        const estaAbierto = navMenu.classList.toggle("open");
        botonMenu.setAttribute("aria-expanded", String(estaAbierto));
    });

    navMenu.querySelectorAll("a").forEach((enlace) => {
        enlace.addEventListener("click", () => {
            navMenu.classList.remove("open");
            botonMenu.setAttribute("aria-expanded", "false");
        });
    });
}

// ===== 2. FILTRO DE CATEGORÍAS DEL MENÚ =====
const botonesFiltro = document.querySelectorAll(".filter-btn");
const tarjetasMenu = document.querySelectorAll(".menu-card");

botonesFiltro.forEach((boton) => {
    boton.addEventListener("click", () => {
        const categoriaSeleccionada = boton.dataset.category;

        botonesFiltro.forEach((b) => b.classList.remove("active"));
        boton.classList.add("active");

        tarjetasMenu.forEach((tarjeta) => {
            const coincide =
                categoriaSeleccionada === "todos" ||
                tarjeta.dataset.category === categoriaSeleccionada;
            tarjeta.classList.toggle("hidden", !coincide);
        });
    });
});

// ===== 3. FECHA MÍNIMA (HOY) EN LOS CAMPOS DE FECHA =====
const hoyISO = new Date().toISOString().split("T")[0];
document.querySelectorAll('input[type="date"]').forEach((inputFecha) => {
    inputFecha.setAttribute("min", hoyISO);
});

// ===== 4. RESERVAS EN LOCALSTORAGE Y RENDERIZADO =====
const STORAGE_KEY = "leVelvetReservas";
const listaReservasEl = document.getElementById("lista-reservas");
const botonLimpiarReservas = document.getElementById("limpiar-reservas");

function leerReservas() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function guardarReserva(reserva) {
    try {
        const existentes = leerReservas();
        existentes.push(reserva);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(existentes));
    } catch (error) {
        // Ignorar si localStorage no está disponible
    }
}

function renderizarReservas() {
    if (!listaReservasEl) return;

    const reservas = leerReservas();
    listaReservasEl.innerHTML = "";

    if (reservas.length === 0) {
        const vacio = document.createElement("li");
        vacio.textContent = "Todavía no hay reservas guardadas.";
        listaReservasEl.appendChild(vacio);
        return;
    }

    reservas.forEach((r) => {
        const item = document.createElement("li");
        item.textContent = `${r.nombre} — ${r.personas} persona(s) — ${r.fecha} (${r.telefono})`;
        listaReservasEl.appendChild(item);
    });
}

if (botonLimpiarReservas) {
    botonLimpiarReservas.addEventListener("click", () => {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            // Ignorar si no está disponible
        }
        renderizarReservas();
    });
}

renderizarReservas();

// ===== 5. FORMULARIOS DE RESERVA (PÁGINA Y MODAL) =====
function configurarFormularioReserva(formulario) {
    if (!formulario) return;

    const mensajeEstado = document.createElement("p");
    mensajeEstado.className = "mensaje-reserva";
    mensajeEstado.style.display = "none";
    formulario.insertAdjacentElement("afterend", mensajeEstado);

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();

        const nombre = formulario.querySelector('input[type="text"]')?.value.trim() || "";
        const telefono = formulario.querySelector('input[type="tel"]')?.value.trim() || "";
        const fecha = formulario.querySelector('input[type="date"]')?.value || "";
        const personas = Number(formulario.querySelector('input[type="number"]')?.value || 0);

        mensajeEstado.style.display = "block";

        if (!nombre || !telefono || !fecha || Number.isNaN(personas) || personas < 1) {
            mensajeEstado.textContent = "Por favor, completa todos los campos correctamente.";
            return;
        }

        if (fecha < hoyISO) {
            mensajeEstado.textContent = "Por favor, elige una fecha de hoy en adelante.";
            return;
        }

        guardarReserva({
            nombre,
            telefono,
            fecha,
            personas,
            creadaEn: new Date().toISOString()
        });

        renderizarReservas();

        mensajeEstado.textContent = `¡Gracias, ${nombre}! Tu solicitud de reserva para ${personas} persona(s) el ${fecha} ha sido recibida.`;
        formulario.reset();

        document.querySelectorAll('input[type="date"]').forEach((inputFecha) => {
            inputFecha.setAttribute("min", hoyISO);
        });
    });
}

configurarFormularioReserva(document.getElementById("reserva-form"));
configurarFormularioReserva(document.getElementById("modal-reserva-form"));

// ===== 6. MODAL DE RESERVA =====
const modalReserva = document.getElementById("reserva-modal");
const botonesAbrirModal = document.querySelectorAll(".open-reserva-modal");
const botonCerrarModal = document.getElementById("close-modal");

function abrirModal() {
    if (!modalReserva) return;
    modalReserva.classList.add("open");
    modalReserva.setAttribute("aria-hidden", "false");
}

function cerrarModal() {
    if (!modalReserva) return;
    modalReserva.classList.remove("open");
    modalReserva.setAttribute("aria-hidden", "true");
}

botonesAbrirModal.forEach((btn) => {
    btn.addEventListener("click", abrirModal);
});

if (botonCerrarModal) {
    botonCerrarModal.addEventListener("click", cerrarModal);
}

if (modalReserva) {
    modalReserva.addEventListener("click", (evento) => {
        if (evento.target === modalReserva) {
            cerrarModal();
        }
    });
}

document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && modalReserva?.classList.contains("open")) {
        cerrarModal();
    }
});