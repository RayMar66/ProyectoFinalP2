// Variables globales
let usuarioAutenticado = null;
let esAdmin = false;
let panelOrigen = null;

console.log("Script cargado correctamente.");

// Funciones de inicialización
document.addEventListener("DOMContentLoaded", function() {
    // === Autenticación ===
    document.getElementById("login-toggle").addEventListener("click", mostrarLogin);
    document.getElementById("register-toggle").addEventListener("click", mostrarRegistro);

    document.getElementById("login-form").addEventListener("submit", function(e) {
        e.preventDefault();
        login();
    });

    document.getElementById("registro-form").addEventListener("submit", function(e) {
        e.preventDefault();
        registrar();
    });

    document.getElementById("recuperar-password").addEventListener("click", function(e) {
        e.preventDefault();
        alert("Funcionalidad de recuperación de contraseña en desarrollo");
    });

    // === Navegación por secciones ===
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            cambiarSeccion(sectionId);
        });
    });

    // === Botones de navegación ===
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", cerrarSesion);
    }

    const volverBtn = document.getElementById("volver-btn");
    if (volverBtn) {
        volverBtn.addEventListener("click", volverAlPanel);
    }

    const volverBtnAdmin = document.getElementById("volver-btn-admin");
    if (volverBtnAdmin) {
        volverBtnAdmin.addEventListener("click", () => {
            document.getElementById("editar-encuesta-panel").style.display = "none";
            document.getElementById("admin-panel").style.display = "block";
        });
    }

    // === Formulario de crear encuesta ===
    const formEncuesta = document.getElementById("form-encuesta");
    if (formEncuesta) {
        formEncuesta.addEventListener("submit", function(e) {
            e.preventDefault();
            crearEncuesta();
        });
    }

    // === Cerrar modales ===
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', function() {
            cerrarModal(this.closest('.modal').id);
        });
    });

    // === Tipo de pregunta ===
    const tipoPregunta = document.getElementById("tipo-pregunta");
    if (tipoPregunta) {
        tipoPregunta.addEventListener("change", actualizarFormularioPregunta);
    }

    // === Agregar opción ===
    const agregarOpcionBtn = document.getElementById("agregar-opcion-btn");
    if (agregarOpcionBtn) {
        agregarOpcionBtn.addEventListener("click", agregarOpcion);
    }

    // === Guardar pregunta ===
    const formPregunta = document.getElementById("form-pregunta");
    if (formPregunta) {
        formPregunta.addEventListener("submit", function(e) {
            e.preventDefault();
            guardarPregunta();
        });
    }

    // === Verificar sesión activa ===
    const userId = localStorage.getItem('userId');
    if (userId) {
        fetch(`http://localhost:5050/api/Usuario/${userId}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        })
        .then(res => {
            if (!res.ok) throw new Error("Sesión inválida");
            return res.json();
        })
        .then(usuario => {
            usuarioAutenticado = {
                id: usuario.idUsuario,
                correo: usuario.correo,
                nombre: usuario.nombre,
                rol: usuario.rol
            };
            mostrarPanelPrincipal();
        })
        .catch(error => {
            console.error("Error al recuperar sesión:", error);
            localStorage.removeItem('userId');
        });
    }
});


// Funciones de autenticación
function mostrarRegistro() {
    document.getElementById("container").classList.add("active");
}

function mostrarLogin() {
    document.getElementById("container").classList.remove("active");
}

async function registrar() {
    const data = {
        nombre: document.getElementById("reg-nombre").value,
        correo: document.getElementById("reg-correo").value,
        clave: document.getElementById("reg-clave").value,
        rol: document.getElementById("reg-rol").value
    };

    if (!data.nombre || !data.correo || !data.clave || !data.rol) {
        mostrarToast("Por favor, completa todos los campos.", "error");
        return;
    }

    try {
        const res = await fetch("http://localhost:5050/api/Usuario/Registro", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const mensaje = await res.text();
        
        if (res.ok) {
            mostrarToast("Registro exitoso. Ahora, inicia sesión.", "success");
            mostrarLogin();
        } else {
            mostrarToast(mensaje || "Error al registrar.", "error");
        }
    } catch (error) {
        console.error('Error al registrar:', error);
        mostrarToast('Hubo un problema al registrar. Intenta de nuevo.', "error");
    }
}

async function login() {
    const data = {
        correo: document.getElementById("log-correo").value,
        clave: document.getElementById("log-clave").value,
    };

    if (!data.correo || !data.clave) {
        mostrarToast("Por favor, completa todos los campos.", "error");
        return;
    }

    try {
        const res = await fetch("http://localhost:5050/api/Usuario/Login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (res.ok) {
            const respuesta = await res.json();
            mostrarToast(respuesta.mensaje, "success");

            usuarioAutenticado = {
                id: respuesta.usuario.id,
                correo: respuesta.usuario.correo,
                nombre: respuesta.usuario.nombre,
                rol: respuesta.usuario.rol
            };

            localStorage.setItem('userId', usuarioAutenticado.id);
            mostrarPanelPrincipal();
        } else {
            const error = await res.json();
            mostrarToast(error.mensaje || "Error desconocido al iniciar sesión.", "error");
        }
    } catch (error) {
        console.error(error);
        mostrarToast("Hubo un problema al iniciar sesión. Intenta de nuevo.", "error");
    }
}

function cerrarSesion() {
    localStorage.removeItem('userId');
    usuarioAutenticado = null;
    ocultarTodosPaneles();
    document.getElementById("auth-container").style.display = "block";
    mostrarLogin();
}

// Funciones para mostrar/ocultar paneles
function mostrarPanelPrincipal() {
    // Ocultar contenedor de autenticación
    document.getElementById('auth-container').style.display = 'none';
    
    // Mostrar panel según el rol del usuario
    if (usuarioAutenticado.rol === 'Admin') {
        document.getElementById('admin-panel').style.display = 'block';
        document.getElementById('user-name').textContent = usuarioAutenticado.nombre;
    } else {
        document.getElementById('user-panel').style.display = 'block';
        document.getElementById('user-name-normal').textContent = usuarioAutenticado.nombre;
        cargarEncuestasDisponibles(); // Cargar encuestas disponibles para usuarios normales
        cargarMisRespuestas();
        actualizarPerfilUsuario();
    }
}

function ocultarTodosPaneles() {
    const paneles = ["auth-container", "admin-panel", "user-panel", "editar-encuesta-panel", "responder-encuesta-panel"];
    paneles.forEach(id => {
        const panel = document.getElementById(id);
        if (panel) {
            panel.style.display = "none";
        }
    });
}



function cambiarSeccion(sectionId) {
    // Desactivar todas las secciones y enlaces de navegación
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Activar la sección seleccionada
    document.getElementById(sectionId).classList.add('active');
    
    // Activar el enlace de navegación correspondiente
    document.querySelector(`.nav-link[data-section="${sectionId}"]`).classList.add('active');
    
    // Cargar datos según la sección
    if (sectionId === 'encuestas-section') {
        cargarMisEncuestas();
    } else if (sectionId === 'estadisticas-section') {
        cargarEncuestasParaEstadisticas();
    }
}

function volverAlPanel() {
    ocultarTodosPaneles();

    if (panelOrigen === "admin") {
        document.getElementById("admin-panel").style.display = "block";
        cargarMisEncuestas();
    } else {
        document.getElementById("user-panel").style.display = "block";
        cargarEncuestasDisponibles();
        cargarMisRespuestas();
    }

    panelOrigen = null; // reseteamos después de volver
}



// Funciones para gestión de encuestas
async function crearEncuesta() {
    const encuestaDTO = {
        Titulo: document.getElementById('enc-titulo').value,
        Descripcion: document.getElementById('enc-desc').value,
        EsPublica: document.getElementById('enc-publica').checked,
        FechaExpiracion: document.getElementById('enc-expiracion').value || null
    };

    if (!encuestaDTO.Titulo) {
        mostrarToast("El título es obligatorio", "error");
        return;
    }

    const userId = localStorage.getItem('userId');

    try {
        const response = await fetch('http://localhost:5050/api/Encuesta/CrearEncuesta', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': userId
            },
            body: JSON.stringify(encuestaDTO)
        });

        const data = await response.json();
        
        if (data.mensaje === "Encuesta creada con éxito") {
            mostrarToast("Encuesta creada exitosamente.", "success");
            document.getElementById('form-encuesta').reset();
            cambiarSeccion('encuestas-section');
        } else {
            mostrarToast(`${data.mensaje}`, "error");
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast("Hubo un error al crear la encuesta.", "error");
    }
}

async function cargarMisEncuestas() {
    const userId = localStorage.getItem('userId');

    if (!userId) {
        console.error('No se encontró el ID de usuario.');
        return;
    }

    try {
        const res = await fetch(`http://localhost:5050/api/Encuesta/ObtenerEncuestas`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': userId
            }
        });

        const encuestas = await res.json();
        const listaEncuestas = document.getElementById("lista-encuestas");
        
        if (encuestas.length === 0) {
            listaEncuestas.innerHTML = "<div class='empty-state'>No has creado encuestas todavía.</div>";
            return;
        }

        listaEncuestas.innerHTML = encuestas.map(e => `
            <div class="encuesta-card" id="encuesta-${e.idEncuesta}">
                <div class="encuesta-header">
                    <h3>${e.titulo}</h3>
                    <span class="badge ${e.activa ? 'active' : 'inactive'}">${e.activa ? 'Activa' : 'Inactiva'}</span>
                </div>
                <p class="encuesta-desc">${e.descripcion}</p>
                <div class="encuesta-meta">
                    <span><i class="fas fa-globe"></i> ${e.esPublica ? 'Pública' : 'Privada'}</span>
                    <span><i class="fas fa-calendar"></i> ${e.fechaExpiracion ? new Date(e.fechaExpiracion).toLocaleDateString() : 'Sin fecha de expiración'}</span>
                </div>
                <div class="encuesta-actions">
                    <button class="btn-outline" onclick="editarEncuesta(${e.idEncuesta})"><i class="fas fa-edit"></i>Editar</button>
                    <button class="btn-primary" onclick="verEstadisticas(${e.idEncuesta})"><i class="fas fa-chart-bar"></i> Estadísticas</button>
                    <button class="btn-danger" onclick="eliminarEncuesta(${e.idEncuesta})"><i class="fas fa-trash"></i> Eliminar</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error al obtener encuestas:', error);
        document.getElementById("lista-encuestas").innerHTML = "<div class='error-state'>Error al cargar encuestas. Intenta de nuevo más tarde.</div>";
    }
}

function editarEncuesta(idEncuesta) {
    console.log("Click en editar encuesta", idEncuesta);
    // Oculta todos los paneles (login, admin, user, etc.)
    ocultarTodosPaneles();

    // Muestra el panel de edición
    const panel = document.getElementById("editar-encuesta-panel");
    if (panel) {
        panel.style.display = "block";
    }

    // Asegura que la sección interna esté activa
    document.querySelectorAll("#editar-encuesta-panel .content-section").forEach(sec => {
        sec.classList.remove("active");
    });
    const detallesSection = document.getElementById("detalles-encuesta-section");
    if (detallesSection) {
        detallesSection.classList.add("active");
    }

    // Mostrar botón "Volver" según el rol
    if (usuarioAutenticado.rol === "Admin") {
        document.getElementById("volver-btn-admin").style.display = "inline-block";
    } else {
        document.getElementById("volver-btn-admin").style.display = "none";
    }

    // Cargar detalles de la encuesta y mostrar pestaña de preguntas
    cargarDetallesEncuesta(idEncuesta);
    mostrarTab('preguntas-tab');
}
window.editarEncuesta = editarEncuesta;





// Cargar los datos actuales de la encuesta y rellenar los inputs
async function cargarDetallesEncuesta(idEncuesta) {
    try {
        const res = await fetch(`http://localhost:5050/api/Encuesta/${idEncuesta}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!res.ok) {
            const msg = await res.text();
            throw new Error(msg);
        }

        const encuesta = await res.json();
        console.log('Encuesta:', encuesta);
    console.log('Campo Título:', document.getElementById("input-editar-titulo"));
    console.log('Campo Desc:', document.getElementById("input-editar-desc"));
    console.log('Campo Pública:', document.getElementById("input-editar-publica"));
    console.log('Campo Expiración:', document.getElementById("input-editar-expiracion"));

        // Rellenar los campos de edición
        document.getElementById("id-encuesta-pregunta").value = encuesta.idEncuesta;
        document.getElementById("input-editar-titulo").value = encuesta.titulo;
        document.getElementById("input-editar-desc").value = encuesta.descripcion || "";
        document.getElementById("input-editar-publica").checked = encuesta.esPublica;
        document.getElementById("input-editar-expiracion").value = encuesta.fechaExpiracion
            ? new Date(encuesta.fechaExpiracion).toISOString().split("T")[0]
            : "";

        // Cargar las preguntas relacionadas (si ya lo hacías)
        cargarPreguntasEncuesta(idEncuesta);

    } catch (error) {
        console.error('Error al cargar detalles de la encuesta:', error);
        mostrarToast("Error al cargar detalles de la encuesta.", "error");
    }
}

// Guardar los cambios realizados en la encuesta
async function guardarEdicionEncuesta() {
    const dto = {
        idEncuesta: parseInt(document.getElementById("id-encuesta-pregunta").value),
        titulo: document.getElementById("input-editar-titulo").value,
        descripcion: document.getElementById("input-editar-desc").value,
        esPublica: document.getElementById("input-editar-publica").checked,
        fechaExpiracion: document.getElementById("input-editar-expiracion").value || null,
        activa: true
    };

    try {
        const res = await fetch("http://localhost:5050/api/Encuesta/actualizar", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dto)
        });

        const data = await res.json();

        if (res.ok) {
            mostrarToast(data.mensaje, "success");
            cargarMisEncuestas();
            volverAlPanel();
        } else {
            mostrarToast(data.mensaje || "Error al actualizar la encuesta", "error");
        }
    } catch (error) {
        console.error("Error al actualizar:", error);
        mostrarToast("Error al conectar con el servidor", "error");
    }
}


// Función para eliminar una encuesta
async function eliminarEncuesta(idEncuesta) {
    const userId = localStorage.getItem('userId');
    
    if (!userId) {
        console.error('No se encontró el ID de usuario.');
        return;
    }

    try {
        const res = await fetch(`http://localhost:5050/api/Encuesta/BorrarEncuesta/${idEncuesta}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': userId
            }
        });

        if (!res.ok) {
            const errorMessage = await res.text(); // Obtener el mensaje de error si no es JSON
            mostrarToast(errorMessage || 'Error al eliminar la encuesta.', "error");
            return;
        }

        const data = await res.json();

        if (data.mensaje) {
            mostrarToast(data.mensaje || 'Encuesta eliminada con éxito.', "success");
        } else {
            mostrarToast('Encuesta eliminada con éxito.', "success");
        }

        // Eliminar la encuesta del DOM
        const encuestaCard = document.getElementById(`encuesta-${idEncuesta}`);
        if (encuestaCard) {
            encuestaCard.remove();
        }
    } catch (error) {
        console.error('Error al eliminar la encuesta:', error);
        mostrarToast("Hubo un error al intentar eliminar la encuesta.", "error");
    }
}



async function cargarDetallesEncuesta(idEncuesta) {
    try {
        const res = await fetch(`http://localhost:5050/api/Encuesta/${idEncuesta}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        const encuesta = await res.json();
        
        // Actualizar título y descripción
        document.getElementById("titulo-encuesta-editar").textContent = encuesta.titulo;
        document.getElementById("descripcion-encuesta-editar").textContent = encuesta.descripcion;
        document.getElementById("fecha-creacion-encuesta").textContent = new Date(encuesta.fechaCreacion).toLocaleDateString();
        document.getElementById("estado-encuesta").textContent = encuesta.activa ? 'Activa' : 'Inactiva';
        
        // Guardar el ID de la encuesta actual para operaciones futuras
        document.getElementById("id-encuesta-pregunta").value = encuesta.idEncuesta;
        
        // Cargar preguntas de la encuesta
        cargarPreguntasEncuesta(idEncuesta);
    } catch (error) {
        console.error('Error al cargar detalles de la encuesta:', error);
        mostrarToast("Error al cargar detalles de la encuesta.", "error");
    }
}

function mostrarTab(tabId) {
    // Ocultar todos los contenidos de pestañas
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Desactivar todos los botones de pestañas
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar el contenido de la pestaña seleccionada
    document.getElementById(tabId).classList.add('active');
    
    // Activar el botón de la pestaña seleccionada
    document.querySelector(`.tab-btn[data-tab="${tabId}"]`).classList.add('active');
    
    // Cargar datos específicos si es necesario
    if (tabId === 'respuestas-tab') {
        const idEncuesta = document.getElementById("id-encuesta-pregunta").value;
        cargarRespuestasEncuesta(idEncuesta);
    }
}

async function cargarPreguntasEncuesta(idEncuesta) {
    try {
        const res = await fetch(`http://localhost:5050/api/Pregunta/porEncuesta/${idEncuesta}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        const preguntas = await res.json();
        const listaPreguntas = document.getElementById("lista-preguntas");

        if (preguntas.length === 0) {
            listaPreguntas.innerHTML = "<div class='empty-state'>Esta encuesta no tiene preguntas todavía.</div>";
            return;
        }

        listaPreguntas.innerHTML = preguntas.map(p => `
            <div class="encuesta-card" id="pregunta-${p.idPregunta}">
                <div class="encuesta-header">
                    <h3>${p.texto}</h3>
                    <span class="badge">${p.tipoPregunta}</span>
                </div>
                <div class="encuesta-actions">
                    <button class="btn-outline" onclick="editarPregunta(${idEncuesta}, ${p.idPregunta})"><i class="fas fa-edit"></i>Editar</button>
                    <button class="btn-danger" onclick="eliminarPregunta(${p.idPregunta})"><i class="fas fa-trash"></i> Eliminar</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error al cargar preguntas:', error);
        document.getElementById("lista-preguntas").innerHTML = "<div class='error-state'>Error al cargar preguntas.</div>";
    }
}


async function cargarRespuestasEncuesta(idEncuesta) {
    try {
        const res = await fetch(`http://localhost:5050/api/Respuesta/porEncuesta/${idEncuesta}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });
        
        const respuestas = await res.json();
        
        // Actualizar contador de respuestas
        document.getElementById("total-respuestas-encuesta").textContent = respuestas.length;
        
        const listaRespuestas = document.getElementById("lista-respuestas");
        
        if (respuestas.length === 0) {
            listaRespuestas.innerHTML = "<div class='empty-state'>Esta encuesta no tiene respuestas todavía.</div>";
            return;
        }
        
        listaRespuestas.innerHTML = respuestas.map(r => `
            <div class="respuesta-card">
                <div class="respuesta-header">
                    <span class="respuesta-usuario">${r.nombreUsuario || r.correoUsuario}</span>
                    <span class="respuesta-fecha">${new Date(r.fechaRespuesta).toLocaleString()}</span>
                </div>
                <div class="respuesta-detalles">
                    <button class="btn-outline" onclick="verDetalleRespuesta(${r.idRespuesta})">
                        <i class="fas fa-eye"></i> Ver detalle
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error al cargar respuestas:', error);
        document.getElementById("lista-respuestas").innerHTML = "<div class='error-state'>Error al cargar respuestas.</div>";
    }
}

// Funciones para gestión de preguntas
function mostrarModalPregunta() {
    const modal = document.getElementById("modal-pregunta");
    modal.style.display = "block";
 // ✅ Cambiar el texto

    
    // Restablecer formulario
    document.getElementById("form-pregunta").reset();
    actualizarFormularioPregunta();
    
    // Asegurarse de que el ID de la encuesta esté establecido
    const idEncuesta = document.getElementById("id-encuesta-pregunta").value;
    if (!idEncuesta) {
        mostrarToast("Error: No se ha seleccionado una encuesta.", "error");
        cerrarModal("modal-pregunta");
    }
}

function cerrarModal(modalId) {
    document.getElementById(modalId).style.display = "none";
}

function actualizarFormularioPregunta() {
    const tipoPregunta = document.getElementById("tipo-pregunta").value;
    const opcionesContainer = document.getElementById("opciones-container");
    const escalaContainer = document.getElementById("escala-container");
    const agregarOpcionBtn = document.getElementById("agregar-opcion-btn");

    if (tipoPregunta === "Opción múltiple") {
        opcionesContainer.style.display = "block";
        escalaContainer.style.display = "none";
        agregarOpcionBtn.style.display = "block";

        // Agregar un par de opciones si está vacío
        if (opcionesContainer.children.length === 0) {
            for (let i = 1; i <= 2; i++) {
                const div = document.createElement("div");
                div.className = "opcion-item";
                div.innerHTML = `
                    <input type="text" class="opcion-texto" placeholder="Opción ${i}" required>
                    <button type="button" class="eliminar-opcion-btn"><i class="fas fa-trash"></i></button>
                `;
                opcionesContainer.appendChild(div);

                div.querySelector('.eliminar-opcion-btn').addEventListener('click', () => {
                    if (opcionesContainer.querySelectorAll('.opcion-item').length > 2) {
                        opcionesContainer.removeChild(div);
                    } else {
                        mostrarToast("Se necesitan al menos dos opciones.", "error");
                    }
                });
            }
        }
    } else {
        // Escala de calificación
        opcionesContainer.innerHTML = ""; // ✅ Limpiar inputs para evitar errores
        opcionesContainer.style.display = "none";
        escalaContainer.style.display = "block";
        agregarOpcionBtn.style.display = "none";

        escalaContainer.innerHTML = `
            <div class="escala-items">
                <div class="escala-item">1 <span>Muy malo</span></div>
                <div class="escala-item">2</div>
                <div class="escala-item">3 <span>Regular</span></div>
                <div class="escala-item">4</div>
                <div class="escala-item">5 <span>Excelente</span></div>
            </div>
        `;
    }
}


function agregarOpcion() {
    const opcionesContainer = document.getElementById("opciones-container");
    const numOpciones = opcionesContainer.querySelectorAll('.opcion-item').length;
    
    const nuevaOpcion = document.createElement('div');
    nuevaOpcion.className = 'opcion-item';
    nuevaOpcion.innerHTML = `
        <input type="text" class="opcion-texto" placeholder="Opción ${numOpciones + 1}" required>
        <button type="button" class="eliminar-opcion-btn"><i class="fas fa-trash"></i></button>
    `;
    
    opcionesContainer.appendChild(nuevaOpcion);
    
    // Agregar event listener para el botón de eliminar
    nuevaOpcion.querySelector('.eliminar-opcion-btn').addEventListener('click', function() {
        if (opcionesContainer.querySelectorAll('.opcion-item').length > 2) {
            opcionesContainer.removeChild(nuevaOpcion);
        } else {
            mostrarToast("Se necesitan al menos dos opciones.", "error");
        }
    });
}

async function guardarPregunta() {
    const idEncuesta = document.getElementById("id-encuesta-pregunta").value;
    const textoPregunta = document.getElementById("texto-pregunta").value;
    const tipoPregunta = document.getElementById("tipo-pregunta").value;
    
    if (!textoPregunta) {
        mostrarToast("Por favor, ingresa el texto de la pregunta.", "error");
        return;
    }
    
    // Crear objeto de pregunta
    let preguntaDTO = {
        IdEncuesta: idEncuesta,
        Texto: textoPregunta,
        TipoPregunta: tipoPregunta,
        Opciones: []
    };
    
    // Agregar opciones si es de tipo múltiple
    if (tipoPregunta === "Opción múltiple") {
        const opcionesInputs = document.querySelectorAll('.opcion-texto');
        
        opcionesInputs.forEach((input, index) => {
            if (input.value.trim()) {
                preguntaDTO.Opciones.push({
                    Texto: input.value.trim(),
                });
            }
        });
        
        if (preguntaDTO.Opciones.length < 2) {
            mostrarToast("Se necesitan al menos dos opciones válidas.", "error");
            return;
        }
    } else {
        // Para escala de calificación
        for (let i = 1; i <= 5; i++) {
            preguntaDTO.Opciones.push({
                Texto: i.toString(),
            });
        }
    }
    
    try {
        const res = await fetch('http://localhost:5050/api/Pregunta/crear', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(preguntaDTO)
        });
        
        if (res.ok) {
            mostrarToast("Pregunta agregada con éxito.", "success");
            cerrarModal("modal-pregunta");
            cargarPreguntasEncuesta(idEncuesta);
        } else {
            const error = await res.text();
            mostrarToast(error || "Error al guardar la pregunta.", "error");
        }
    } catch (error) {
        console.error('Error al guardar pregunta:', error);
        mostrarToast("Error de conexión al guardar la pregunta.", "error");
    }
}

async function editarPregunta(idEncuesta, idPregunta) {
    try {
        const res = await fetch(`http://localhost:5050/api/Pregunta/porEncuesta/${idEncuesta}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!res.ok) {
            throw new Error('Error al obtener las preguntas.');
        }

        const preguntas = await res.json();

        console.log('Preguntas obtenidas:', preguntas);
        console.log('Buscando pregunta con idPregunta:', idPregunta);

        // Buscar la pregunta específica (comparando como número)
        const pregunta = preguntas.find(p => p.idPregunta === parseInt(idPregunta));

        if (!pregunta) {
            throw new Error('Pregunta no encontrada.');
        }

        // Mostrar el modal
        const modal = document.getElementById("modal-pregunta");
        modal.querySelector('h2').textContent = "Editar Pregunta";
        modal.style.display = "block";

        // Rellenar datos
        document.getElementById("texto-pregunta").value = pregunta.texto || '';
        const selectTipo = document.getElementById("tipo-pregunta");

        for (let i = 0; i < selectTipo.options.length; i++) {
            if (selectTipo.options[i].value === pregunta.tipoPregunta) {
                selectTipo.selectedIndex = i;
                break;
            }
        }

        actualizarFormularioPregunta();

        const opcionesContainer = document.getElementById("opciones-container");
        opcionesContainer.innerHTML = '';

        if (pregunta.tipoPregunta === "Opción múltiple" && pregunta.opcions && pregunta.opcions.length > 0) {
            pregunta.opcions.forEach(opcion => {
                const nuevaOpcion = document.createElement('div');
                nuevaOpcion.className = 'opcion-item';
                nuevaOpcion.innerHTML = `
                    <input type="text" class="opcion-texto" value="${opcion.texto}" required>
                    <button type="button" class="eliminar-opcion-btn"><i class="fas fa-trash"></i></button>
                `;
                opcionesContainer.appendChild(nuevaOpcion);

                nuevaOpcion.querySelector('.eliminar-opcion-btn').addEventListener('click', function () {
                    if (opcionesContainer.querySelectorAll('.opcion-item').length > 2) {
                        opcionesContainer.removeChild(nuevaOpcion);
                    } else {
                        mostrarToast("Se necesitan al menos dos opciones.", "error");
                    }
                });
            });
        }

        // Configurar el submit del formulario para actualizar
        const form = document.getElementById("form-pregunta");
        form.onsubmit = async function (e) {
            e.preventDefault();
            await actualizarPregunta(idPregunta);
        };

    } catch (error) {
        console.error('Error al cargar pregunta para editar:', error);
        mostrarToast("Error al cargar datos de la pregunta.", "error");
    }
}

async function actualizarPregunta(idPregunta) {
    const textoPregunta = document.getElementById("texto-pregunta").value;
    const tipoPregunta = document.getElementById("tipo-pregunta").value;
    
    if (!textoPregunta) {
        mostrarToast("Por favor, ingresa el texto de la pregunta.", "error");
        return;
    }
    
    let preguntaDTO = {
        IdPregunta: idPregunta,
        Texto: textoPregunta,
        TipoPregunta: tipoPregunta,
        Opciones: []
    };
    
    if (tipoPregunta === "Opción múltiple") {
        const opcionesInputs = document.querySelectorAll('.opcion-texto');
        
        opcionesInputs.forEach((input) => {
            if (input.value.trim()) {
                preguntaDTO.Opciones.push({
                    Texto: input.value.trim(),
                });
            }
        });
        
        if (preguntaDTO.Opciones.length < 2) {
            mostrarToast("Se necesitan al menos dos opciones válidas.", "error");
            return;
        }
    } else {
        for (let i = 1; i <= 5; i++) {
            preguntaDTO.Opciones.push({ Texto: i.toString() });
        }
    }
    
    try {
        const res = await fetch(`http://localhost:5050/api/Pregunta/actualizar/${idPregunta}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(preguntaDTO)
        });
        
        if (res.ok) {
            mostrarToast("Pregunta actualizada con éxito.", "success");
            cerrarModal("modal-pregunta");

            const idEncuesta = document.getElementById("id-encuesta-pregunta").value;
            cargarPreguntasEncuesta(idEncuesta); // 🚀 Recargar preguntas actualizadas
        } else {
            const error = await res.text();
            mostrarToast(error || "Error al actualizar la pregunta.", "error");
        }
    } catch (error) {
        console.error('Error al actualizar pregunta:', error);
        mostrarToast("Error de conexión al actualizar la pregunta.", "error");
    }
}


async function eliminarPregunta(idPregunta) {
    if (!confirm("¿Está seguro de eliminar esta pregunta? Esta acción no se puede deshacer.")) {
        return;
    }
    
    try {
        const res = await fetch(`http://localhost:5050/api/Pregunta/eliminar/${idPregunta}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });
        
        if (res.ok) {
            mostrarToast("Pregunta eliminada correctamente", "success");
            
            // Obtener ID de la encuesta actual y recargar preguntas
            const idEncuesta = document.getElementById("id-encuesta-pregunta").value;
            cargarPreguntasEncuesta(idEncuesta);
        } else {
            const error = await res.text();
            mostrarToast(error || "Error al eliminar la pregunta.", "error");
        }
    } catch (error) {
        console.error('Error al eliminar pregunta:', error);
        mostrarToast("Error de conexión al eliminar la pregunta.", "error");
    }
}

// Funciones para ver estadísticas y datos
function verEstadisticas(idEncuesta) {
    cambiarSeccion('estadisticas-section');
    const selector = document.getElementById('selector-encuesta-stats');
    
    // Seleccionar la encuesta en el dropdown
    for (let i = 0; i < selector.options.length; i++) {
        if (selector.options[i].value == idEncuesta) {
            selector.selectedIndex = i;
            break;
        }
    }
    
    // Cargar estadísticas
    cargarEstadisticasEncuesta(idEncuesta);
}

async function cargarEncuestasParaEstadisticas() {
    const userId = localStorage.getItem('userId');
    const selector = document.getElementById('selector-encuesta-stats');

    try {
        const res = await fetch(`http://localhost:5050/api/Encuesta/ObtenerEncuestas`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': userId
            }
        });
        
        const encuestas = await res.json();

        // Limpiar opciones anteriores, excepto la primera
        while (selector.options.length > 1) {
            selector.remove(1);
        }

        // ❌ Limpiar event listeners antiguos (creamos un clon del nodo)
        const nuevoSelector = selector.cloneNode(true);
        selector.parentNode.replaceChild(nuevoSelector, selector);

        // Agregar encuestas al nuevo selector
        encuestas.forEach(encuesta => {
            const option = document.createElement('option');
            option.value = encuesta.idEncuesta;
            option.textContent = encuesta.titulo;
            nuevoSelector.appendChild(option);
        });

        // Agregar nuevo event listener
        nuevoSelector.addEventListener('change', function() {
            const idEncuesta = this.value;
            if (idEncuesta) {
                cargarEstadisticasEncuesta(idEncuesta);
            } else {
                document.getElementById("total-respuestas").textContent = "0";
                document.getElementById("preguntas-estadisticas").innerHTML = "<div class='empty-state'>Selecciona una encuesta para ver sus estadísticas.</div>";
            }
        });

    } catch (error) {
        console.error('Error al cargar encuestas para estadísticas:', error);
        selector.innerHTML = "<option value=''>Error al cargar encuestas</option>";
    }
}


async function cargarEstadisticasEncuesta(idEncuesta) {
    try {
        // 1. Cargar estadísticas de la encuesta
        const res = await fetch(`http://localhost:5050/api/Respuesta/estadisticas/${idEncuesta}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });
        const data = await res.json();

        // 2. Actualizar total de respuestas
        document.getElementById("total-respuestas").textContent = data.totalRespuestas || 0;

        const preguntasEstadisticas = document.getElementById("preguntas-estadisticas");
        preguntasEstadisticas.innerHTML = '';

        if (!data.preguntas || data.preguntas.length === 0) {
            preguntasEstadisticas.innerHTML = "<div class='empty-state'>Esta encuesta no tiene preguntas todavía.</div>";
            return;
        }

        // 3. Recorrer preguntas
        data.preguntas.forEach((pregunta, index) => {
            const preguntaStats = document.createElement('div');
            preguntaStats.className = 'pregunta-stats';
            preguntaStats.innerHTML = `
                <h3>Pregunta ${index + 1}: ${pregunta.texto}</h3>
                <p><strong>Tipo:</strong> ${pregunta.tipoPregunta}</p>
            `;

            const graficoContainer = document.createElement('div');
            graficoContainer.className = 'grafico-container';

            if (pregunta.tipoPregunta === "Opción múltiple") {
                const labels = pregunta.opciones.map(op => op.texto);
                const valores = pregunta.opciones.map(op => op.conteo);

                const canvas = document.createElement('canvas');
                graficoContainer.appendChild(canvas);

                const ctx = canvas.getContext('2d');
                new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: labels,
                        datasets: [{
                            label: 'Cantidad de respuestas',
                            data: valores,
                            backgroundColor: 'rgba(54, 162, 235, 0.6)',
                            borderColor: 'rgba(54, 162, 235, 1)',
                            borderWidth: 1
                        }]
                    },
                    options: {
                        responsive: true,
                        animation: { duration: 800 }, // 🎨 animación suave
                        scales: {
                            y: {
                                beginAtZero: true,
                                ticks: {
                                    precision: 0
                                }
                            }
                        }
                    }
                });
            } else if (pregunta.tipoPregunta === "Escala de calificación") {
                const stats = pregunta.estadisticas;
                if (stats) {
                    preguntaStats.innerHTML += `
                        <p><strong>Promedio:</strong> ${stats.promedio}</p>
                        <p><strong>Mediana:</strong> ${stats.mediana}</p>
                        <p><strong>Moda:</strong> ${stats.moda}</p>
                        <p><strong>Total respuestas:</strong> ${stats.totalRespuestas}</p>
                    `;
                }
            }

            preguntaStats.appendChild(graficoContainer);
            preguntasEstadisticas.appendChild(preguntaStats);
        });

        // 4. Botones de exportar
        document.getElementById("exportar-pdf").onclick = (e) => {
            e.preventDefault(); // ⛔️ Detener comportamiento de submit
            exportarEstadisticas(idEncuesta, 'pdf');
        };
        
        document.getElementById("exportar-excel").onclick = (e) => {
            e.preventDefault(); // ⛔️ Detener comportamiento de submit
            exportarEstadisticas(idEncuesta, 'excel');
        };
        

    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
        document.getElementById("preguntas-estadisticas").innerHTML = "<div class='error-state'>Error al cargar estadísticas. Intenta de nuevo más tarde.</div>";
    }
}



async function exportarEstadisticas(idEncuesta, formato = "pdf") {
    try {
        const url = `http://localhost:5050/api/Respuesta/exportar/${idEncuesta}/${formato}`;
        const res = await fetch(url, {
            method: "GET"
        });

        if (!res.ok) {
            const error = await res.text();
            console.error("Error al generar el reporte:", error);
            mostrarToast("Error al generar el reporte", "error");
            return;
        }

        const blob = await res.blob();
        const tipoContenido = res.headers.get("Content-Type") || "application/octet-stream";
        const extension = formato === "pdf" ? "pdf" : "xlsx";
        const nombreArchivo = `reporte_encuesta_${idEncuesta}.${extension}`;

        const enlace = document.createElement("a");
        enlace.href = URL.createObjectURL(blob);
        enlace.download = nombreArchivo;
        document.body.appendChild(enlace);
        enlace.click();
        document.body.removeChild(enlace);

        mostrarToast(`Reporte ${formato.toUpperCase()} descargado con éxito`, "success");
    } catch (err) {
        console.error("Error al exportar estadísticas:", err);
        mostrarToast("Hubo un error al exportar estadísticas", "error");
    }
}

async function verDetalleRespuesta(idRespuesta) {
    try {
        const res = await fetch(`http://localhost:5050/api/Respuesta/${idRespuesta}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        const respuesta = await res.json();
        
        const modal = document.getElementById('modal-detalle-respuesta');
        
        // Rellenar información
        const respuestaInfo = modal.querySelector('.respuesta-info');
        const respuestasDetalle = modal.querySelector('.respuestas-detalle');

        respuestaInfo.innerHTML = `
            <p><strong>Usuario:</strong> ${respuesta.nombreUsuario || respuesta.correoUsuario}</p>
            <p><strong>Fecha:</strong> ${new Date(respuesta.fechaRespuesta).toLocaleString()}</p>
        `;

        respuestasDetalle.innerHTML = respuesta.detalles.map(detalle => `
            <div class="respuesta-item">
                <p class="pregunta-texto">${detalle.textoPregunta}</p>
                <p class="respuesta-texto">${detalle.textoRespuesta}</p>
            </div>
        `).join('');

        // Mostrar modal
        modal.style.display = 'block';

        // Agregar evento para cerrar modal
        const closeBtn = modal.querySelector('.close-modal');
        closeBtn.onclick = function() {
            modal.style.display = 'none';
        };

    } catch (error) {
        console.error('Error al cargar detalle de respuesta:', error);
        mostrarToast("Error al cargar detalle de la respuesta.", "error");
    }
}

async function mostrarPanelResponder(idEncuesta, titulo, descripcion) {
    console.log("🟡 mostrarPanelResponder:", idEncuesta, titulo);
    console.log("📍 userId antes de cargar preguntas:", localStorage.getItem('userId'));
    try {
        ocultarTodosPaneles();
        document.getElementById('responder-encuesta-panel').style.display = 'block';
        document.getElementById('formulario-responder-section').style.display = 'block';

        // Título y descripción
        document.getElementById('titulo-encuesta-responder').textContent = titulo;
        document.getElementById('descripcion-encuesta-responder').textContent = descripcion || "Sin descripción";

        const contenedorPreguntas = document.getElementById('preguntas-responder');
        contenedorPreguntas.innerHTML = "Cargando preguntas...";

        // --- AQUÍ TRAÉS LAS PREGUNTAS ---
        const res = await fetch(`http://localhost:5050/api/Pregunta/porEncuesta/${idEncuesta}`);
        if (!res.ok) throw new Error("Error al obtener las preguntas");

        const preguntas = await res.json();

        contenedorPreguntas.innerHTML = ""; // Limpiar cargando

        preguntas.forEach(pregunta => {
            const divPregunta = document.createElement('div');
            divPregunta.className = 'pregunta-responder';

            const preguntaTexto = document.createElement('p');
            preguntaTexto.textContent = pregunta.texto;
            divPregunta.appendChild(preguntaTexto);

            if (pregunta.tipoPregunta === 'Opción múltiple') {
                if (pregunta.opcions && pregunta.opcions.length > 0) {
                    pregunta.opcions.forEach(opcion => {
                        const input = document.createElement('input');
                        input.type = 'radio';
                        input.name = `pregunta_${pregunta.idPregunta}`;
                        input.value = opcion.idOpcion;
                        input.required = true;

                        const label = document.createElement('label');
                        label.textContent = opcion.texto;

                        divPregunta.appendChild(input);
                        divPregunta.appendChild(label);
                    });
                } else {
                    divPregunta.innerHTML += '<p><em>Sin opciones disponibles</em></p>';
                }
            } else if (pregunta.tipoPregunta === 'Escala de calificación') {
                for (let i = 1; i <= 5; i++) {
                    const input = document.createElement('input');
                    input.type = 'radio';
                    input.name = `pregunta_${pregunta.idPregunta}`;
                    input.value = i;
                    input.required = true;

                    const label = document.createElement('label');
                    label.textContent = i;

                    divPregunta.appendChild(input);
                    divPregunta.appendChild(label);
                }
            }

            contenedorPreguntas.appendChild(divPregunta);
        });

    } catch (error) {
        console.error('Error al cargar preguntas:', error);
        mostrarToast("Error al cargar preguntas.", "error");
    }
}





// Funciones para responder encuestas
function responderEncuesta(idEncuesta) {
    panelOrigen = "usuario";
    ocultarTodosPaneles();
    document.getElementById("responder-encuesta-panel").style.display = "block";
    cargarEncuestaParaResponder(idEncuesta);
}

async function cargarEncuestaParaResponder(idEncuesta) {
    try {
        // 1. Cargar encuesta
        const resEncuesta = await fetch(`http://localhost:5050/api/Encuesta/${idEncuesta}`);
        if (!resEncuesta.ok) throw new Error("No se pudo obtener la encuesta");

        const encuesta = await resEncuesta.json();
        document.getElementById("titulo-encuesta-responder").textContent = encuesta.titulo;
        document.getElementById("descripcion-encuesta-responder").textContent = encuesta.descripcion || "Sin descripción";

        // 2. Cargar preguntas
        const resPreguntas = await fetch(`http://localhost:5050/api/Pregunta/porEncuesta/${idEncuesta}`);
        if (!resPreguntas.ok) throw new Error("No se pudieron cargar las preguntas");

        const preguntas = await resPreguntas.json();
        const contenedor = document.getElementById("preguntas-responder");
        contenedor.innerHTML = "";

        preguntas.forEach(pregunta => {
            const div = document.createElement("div");
            div.className = "pregunta-card";
            div.innerHTML = `
                <h3 class="pregunta-texto">${pregunta.texto}</h3>
                <div class="opciones" id="opciones-${pregunta.idPregunta}"></div>
            `;
            contenedor.appendChild(div);

            const opciones = document.getElementById(`opciones-${pregunta.idPregunta}`);

            if (pregunta.tipoPregunta === "Opción múltiple") {
                pregunta.opcions?.forEach(opcion => {
                    const label = document.createElement("label");
                    label.className = "opcion-label";
                    label.style.display = "flex";
                    label.style.alignItems = "center";
                    label.style.gap = "10px";
                    label.style.background = "#f9f9f9";
                    label.style.padding = "10px";
                    label.style.borderRadius = "10px";
                    label.style.marginBottom = "10px";
                    label.style.cursor = "pointer";
                    label.style.transition = "background-color 0.3s";

                    label.innerHTML = `
                        <input type="checkbox" name="pregunta-${pregunta.idPregunta}" value="${opcion.idOpcion}" style="transform: scale(1.5);">
                        <span style="font-size: 16px;">${opcion.texto}</span>
                    `;
                    opciones.appendChild(label);

                    const input = label.querySelector('input');
                    input.addEventListener('change', () => {
                        if (input.checked) {
                            label.style.backgroundColor = "#d0e8ff"; // Azul clarito
                        } else {
                            label.style.backgroundColor = "#f9f9f9"; // Volver a fondo normal
                        }
                    });
                });
            } else {
                for (let i = 1; i <= 5; i++) {
                    const label = document.createElement("label");
                    label.className = "opcion-label";
                    label.style.display = "flex";
                    label.style.alignItems = "center";
                    label.style.gap = "10px";
                    label.style.background = "#f9f9f9";
                    label.style.padding = "10px";
                    label.style.borderRadius = "10px";
                    label.style.marginBottom = "10px";
                    label.style.cursor = "pointer";
                    label.style.transition = "background-color 0.3s";

                    label.innerHTML = `
                        <input type="radio" name="pregunta-${pregunta.idPregunta}" value="${i}" style="transform: scale(1.5);">
                        <span style="font-size: 16px;">${i}</span>
                    `;
                    opciones.appendChild(label);

                    const input = label.querySelector('input');
                    input.addEventListener('change', () => {
                        // Quitar selección a todos los radios
                        opciones.querySelectorAll('label').forEach(l => {
                            l.style.backgroundColor = "#f9f9f9";
                        });
                        // Activar fondo del seleccionado
                        label.style.backgroundColor = "#d0e8ff";
                    });
                }
            }
        });

        // 3. Mostrar panel
        document.getElementById("formulario-responder-section").style.display = "block";

        // 4. Conectar botón de enviar
        const btnEnviar = document.getElementById("btn-enviar-respuestas");
        btnEnviar.onclick = async () => {
            console.log("👉 Enviando respuestas...");

            const detalles = [];

            preguntas.forEach(pregunta => {
                if (pregunta.tipoPregunta === "Opción múltiple") {
                    document.querySelectorAll(`input[name="pregunta-${pregunta.idPregunta}"]:checked`).forEach(opcion => {
                        detalles.push({
                            idPregunta: pregunta.idPregunta,
                            idOpcion: parseInt(opcion.value),
                            valorEscala: null
                        });
                    });
                } else {
                    const opcion = document.querySelector(`input[name="pregunta-${pregunta.idPregunta}"]:checked`);
                    if (opcion) {
                        detalles.push({
                            idPregunta: pregunta.idPregunta,
                            idOpcion: null,
                            valorEscala: parseInt(opcion.value)
                        });
                    }
                }
            });

            const userId = localStorage.getItem('userId');
            if (!userId) {
                mostrarToast("No estás autenticado. Por favor inicia sesión.", "error");
                return;
            }

            if (detalles.length === 0) {
                mostrarToast("Debes responder al menos una pregunta.", "error");
                return;
            }

            const datos = {
                respuesta: {
                    idEncuesta: idEncuesta,
                    idUsuario: parseInt(userId)
                },
                detalles: detalles
            };

            try {
                const res = await fetch("http://localhost:5050/api/Respuesta/registrar", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(datos)
                });

                const resultado = await res.json();
                console.log("📬 Respuesta del backend:", resultado);

                if (res.ok && resultado.success) {
                    mostrarToast("✅ Respuesta registrada correctamente", "success");
                    await new Promise(resolve => setTimeout(resolve, 1000)); // Para ver el Toast
                    volverAlPanel();
                } else {
                    mostrarToast(resultado.mensaje || "Error al registrar respuestas", "error");
                }
            } catch (error) {
                console.error("🔥 Error al enviar respuesta:", error);
                mostrarToast("Error de red al enviar respuestas.", "error");
            }
        };

    } catch (error) {
        console.error("❌ Error al cargar encuesta:", error);
        document.getElementById("preguntas-responder").innerHTML = `<p class="error">No se pudo cargar la encuesta.</p>`;
    }
}



// Utilidades
function mostrarToast(mensaje, tipo) {
    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toast-message");
    
    toast.className = `toast ${tipo}`;
    toastMessage.textContent = mensaje;
    
    toast.classList.add("show");
    
    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// Event listeners adicionales
document.addEventListener("DOMContentLoaded", function() {
    // Agregar evento para botón de agregar pregunta
    if (document.getElementById("agregar-pregunta-btn")) {
        document.getElementById("agregar-pregunta-btn").addEventListener("click", mostrarModalPregunta);
    }
    
    // Eventos para pestañas en edición de encuesta
    document.querySelectorAll('.tab-btn').forEach(tabBtn => {
        tabBtn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            mostrarTab(tabId);
        });
    });
    
    // Evento para selector de encuestas en estadísticas
    if (document.getElementById("selector-encuesta-stats")) {
        document.getElementById("selector-encuesta-stats").addEventListener("change", function() {
            const idEncuesta = this.value;
            if (idEncuesta) {
                cargarEstadisticasEncuesta(idEncuesta);
            }
        });
    }
    
    // Evento para búsqueda de encuestas
    if (document.getElementById("btn-buscar")) {
        document.getElementById("btn-buscar").addEventListener("click", function() {
            const termino = document.getElementById("buscar-encuesta").value.trim().toLowerCase();
            filtrarEncuestas(termino);
        });
        
        document.getElementById("buscar-encuesta").addEventListener("keyup", function(e) {
            if (e.key === "Enter") {
                const termino = this.value.trim().toLowerCase();
                filtrarEncuestas(termino);
            }
        });
    }
});

// Función para filtrar encuestas
function filtrarEncuestas(termino) {
    const cards = document.querySelectorAll('.encuesta-card');
    
    cards.forEach(card => {
        const titulo = card.querySelector('h3').textContent.toLowerCase();
        const descripcion = card.querySelector('.encuesta-desc').textContent.toLowerCase();
        
        if (titulo.includes(termino) || descripcion.includes(termino)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Event listener para todo el documento después de la carga
window.addEventListener('click', function(event) {
    // Si el usuario hace clic fuera de un modal, cerrarlo
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
});

async function cargarEncuestasDisponibles() {
    const userId = localStorage.getItem('userId');

    if (!userId){
            console.error(' Usuario no autenticado. ')
            return;
    }

    try {
        console.log(userId);
        const res = await fetch('http://localhost:5050/api/Encuesta/privadas', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json',
                'X-User-Id': userId.toString()
            }
        });
        
        if (!res.ok) {
            const error = await res.text();
            throw new Error(error || 'Error al obtener encuestas');
        }
        
        const encuestas = await res.json();
        const contenedor = document.getElementById('lista-encuestas-disponibles');
        contenedor.innerHTML = '';
        
        if (encuestas.length === 0) {
            contenedor.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list fa-3x"></i>
                    <h3>No hay encuestas disponibles</h3>
                    <p>En este momento no hay encuestas privadas     para responder.</p>
                </div>
            `;
            return;
        }
        
        // Aplicar filtros si existen
        const textoBusqueda = document.getElementById('buscar-encuesta-user').value.toLowerCase();
        const filtroOrden = document.getElementById('filtro-orden').value;
        
        // Filtrar por texto
        let encuestasFiltradas = encuestas;
        if (textoBusqueda) {
            encuestasFiltradas = encuestasFiltradas.filter(e => 
                e.titulo.toLowerCase().includes(textoBusqueda) || 
                (e.descripcion && e.descripcion.toLowerCase().includes(textoBusqueda))
            );
        }
        
        // Ordenar encuestas
        if (filtroOrden === 'reciente') {
            encuestasFiltradas.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
        } else if (filtroOrden === 'antigua') {
            encuestasFiltradas.sort((a, b) => new Date(a.fechaCreacion) - new Date(b.fechaCreacion));
        } else if (filtroOrden === 'alfabetico') {
            encuestasFiltradas.sort((a, b) => a.titulo.localeCompare(b.titulo));
        }
        
        encuestasFiltradas.forEach(encuesta => {
            const card = document.createElement('div');
            card.className = 'encuesta-card';
        
            card.innerHTML = `
                <h3>${encuesta.titulo}</h3>
                <p>${encuesta.descripcion ? (encuesta.descripcion.substring(0, 100) + (encuesta.descripcion.length > 100 ? '...' : '')) : 'Sin descripción'}</p>
                <div class="encuesta-meta">
                    <span><i class="fas fa-calendar-alt"></i> ${formatearFecha(encuesta.fechaCreacion)}</span>
                    <span><i class="fas fa-question-circle"></i> ${encuesta.totalPreguntas || 0} preguntas</span>
                </div>
                <div class="encuesta-footer">
                    <div class="encuesta-actions"></div> <!-- div vacío donde va el botón -->
                </div>
            `;
        
            // Crear botón dinámicamente
            const boton = document.createElement('button');
            boton.className = 'btn-llenar';
            boton.innerHTML = `<i class="fas fa-edit"></i> Llenar`;
        
            boton.addEventListener('click', () => {
                console.log("🟩 Se hizo clic en 'Llenar' para la encuesta:", encuesta.idEncuesta);
                mostrarToast("Abriendo encuesta para responder...", "info");
                responderEncuesta(encuesta.idEncuesta); // <--- CORREGIDO
            });                     
        
            // Insertar el botón en el div de acciones
            card.querySelector('.encuesta-actions').appendChild(boton);
        
            contenedor.appendChild(card);
        });
           
        
        // Agregar event listeners a los botones de responder
        document.querySelectorAll('.responder-encuesta-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const encuestaId = this.getAttribute('data-id');
                abrirEncuestaResponder(encuestaId);
            });
        });
        
    } catch (error) {
        console.error('Error al cargar encuestas disponibles:', error);
        document.getElementById('lista-encuestas-disponibles').innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle fa-3x"></i>
                <h3>Error al cargar encuestas</h3>
                <p>Hubo un problema al obtener las encuestas disponibles. Intenta recargar la página.</p>
            </div>
        `;
    }
    
    
}

function abrirEncuestaResponder(idEncuesta) {
    // Ocultar panel de usuario
    document.getElementById('user-panel').style.display = 'none';
    
    // Mostrar panel de responder encuesta
    document.getElementById('responder-encuesta-panel').style.display = 'block';
    
    // Cargar los detalles de la encuesta y sus preguntas
    cargarEncuestaParaResponder(idEncuesta);
}


async function cargarMisRespuestas() {
    try {
        const userId = localStorage.getItem('userId');
        const res = await fetch(`http://localhost:5050/api/Respuesta/porUsuario/${userId}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        const contenedor = document.getElementById('lista-mis-respuestas');
        const sinRespuestas = document.getElementById('sin-respuestas');

        if (!res.ok) {
            // 👉 Si no es OK, puede ser 404 u otro error
            contenedor.style.display = 'none';
            sinRespuestas.style.display = 'block';
            return;
        }

        const respuestas = await res.json();

        // 🚨 Nueva validación ultra segura
        if (!Array.isArray(respuestas)) {
            console.warn('No recibí un array:', respuestas);
            contenedor.style.display = 'none';
            sinRespuestas.style.display = 'block';
            return;
        }

        if (respuestas.length === 0) {
            contenedor.style.display = 'none';
            sinRespuestas.style.display = 'block';
            return;
        }

        contenedor.innerHTML = '';
        contenedor.style.display = 'grid';
        sinRespuestas.style.display = 'none';

        respuestas.forEach(respuesta => {
            const card = document.createElement('div');
            card.className = 'encuesta-card';
            card.innerHTML = `
                <h3>${respuesta.tituloEncuesta}</h3>
                <div class="encuesta-meta">
                    <span><i class="fas fa-calendar-alt"></i> Respondida el: ${formatearFecha(respuesta.fechaRespuesta)}</span>
                </div>
                <div class="encuesta-actions">
                    <button class="btn-outline ver-detalle-respuesta-btn" data-id="${respuesta.idRespuesta}">
                        <i class="fas fa-eye"></i> Ver Respuestas
                    </button>
                </div>
            `;
            contenedor.appendChild(card);
        });

        document.getElementById('total-encuestas-respondidas').textContent = respuestas.length;

    } catch (error) {
        console.error('Error al cargar mis respuestas:', error);
        document.getElementById('lista-mis-respuestas').innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle fa-3x"></i>
                <h3>Error al cargar respuestas</h3>
                <p>Hubo un problema al obtener tus respuestas. Intenta recargar la página.</p>
            </div>
        `;
    }
}

function actualizarPerfilUsuario() {
    document.getElementById('perfil-nombre').textContent = usuarioAutenticado.nombre;
    document.getElementById('perfil-email').textContent = usuarioAutenticado.correo;
    
    // Obtener fecha de registro (simulada)
    const fechaFormateada = formatearFecha(new Date());
    document.getElementById('fecha-registro').textContent = fechaFormateada;
}

function mostrarFormularioRespuesta(idEncuesta) {
    // Oculta el panel actual
    document.getElementById("user-panel").style.display = "none";

    // Muestra la sección del formulario de respuestas
    document.getElementById("formulario-responder-section").style.display = "block";

    // Cargar la encuesta y sus preguntas
    cargarEncuestaParaResponder(idEncuesta);
}


document.addEventListener('DOMContentLoaded', function() {
    // Event listener para el botón de cerrar sesión
    document.getElementById('logout-btn-user').addEventListener('click', function() {
        localStorage.removeItem('userId');
        usuarioAutenticado = null;
        document.getElementById('user-panel').style.display = 'none';
        document.getElementById('auth-container').style.display = 'flex';
        mostrarToast('Sesión cerrada correctamente', 'success');
    });
    
    // Event listener para el botón de volver desde el panel de responder
    document.getElementById('volver-responder-btn').addEventListener('click', volverAlPanel);
    
    // Event listener para el formulario de cambio de contraseña
    document.getElementById('cambiar-password-btn').addEventListener('click', function() {
        document.getElementById('modal-cambiar-password').style.display = 'block';
    });
    
    // Event listeners para navegación entre secciones
    document.querySelectorAll('.panel-nav .nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover clase active de todos los links
            document.querySelectorAll('.panel-nav .nav-link').forEach(l => l.classList.remove('active'));
            // Añadir clase active al link clickeado
            this.classList.add('active');
            
            // Ocultar todas las secciones
            document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
            
            // Mostrar la sección correspondiente
            const targetSection = this.getAttribute('data-section');
            document.getElementById(targetSection).classList.add('active');
        });
    });
    
    // Event listener para la búsqueda de encuestas
    document.getElementById('btn-buscar-user').addEventListener('click', function() {
        cargarEncuestasDisponibles();
    });
    
    document.getElementById('buscar-encuesta-user').addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            cargarEncuestasDisponibles();
        }
    });
    
    // Event listeners para filtros
    document.getElementById('filtro-orden').addEventListener('change', cargarEncuestasDisponibles);
    
    // Event listener para formulario de cambio de contraseña
    document.getElementById('form-cambiar-password').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const passwordActual = document.getElementById('password-actual').value;
        const passwordNueva = document.getElementById('password-nueva').value;
        const passwordConfirmar = document.getElementById('password-confirmar').value;
        
        if (passwordNueva !== passwordConfirmar) {
            mostrarToast('Las contraseñas nuevas no coinciden', 'error');
            return;
        }
        
        try {
            const datos = {
                idUsuario: usuarioAutenticado.id,
                passwordActual: passwordActual,
                passwordNueva: passwordNueva
            };
            
            const res = await fetch('http://localhost:5050/api/Usuario/cambiarPassword', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            
            if (res.ok) {
                mostrarToast('Contraseña actualizada correctamente', 'success');
                document.getElementById('modal-cambiar-password').style.display = 'none';
                document.getElementById('form-cambiar-password').reset();
            } else {
                const error = await res.json();
                mostrarToast(error.mensaje || 'Error al cambiar la contraseña', 'error');
            }
        } catch (error) {
            console.error('Error al cambiar contraseña:', error);
            mostrarToast('Error de conexión al cambiar la contraseña', 'error');
        }
    });
    
    // Cerrar modales con el botón X
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Cerrar modales haciendo clic fuera del contenido
    window.addEventListener('click', function(e) {
        document.querySelectorAll('.modal').forEach(modal => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
});

function formatearFecha(fechaISO) {
    const fecha = new Date(fechaISO);
    return fecha.toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}
