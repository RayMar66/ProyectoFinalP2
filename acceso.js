
import { mostrarToast } from './utils.js';
import { mostrarPanelPrincipal, ocultarTodosPaneles } from './ui.js';

export let usuarioAutenticado = null;

export function mostrarRegistro() {
    document.getElementById("container").classList.add("active");
}

export function mostrarLogin() {
    document.getElementById("container").classList.remove("active");
}

export async function registrar() {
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

export async function login() {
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

export function cerrarSesion() {
    localStorage.removeItem('userId');
    usuarioAutenticado = null;
    ocultarTodosPaneles();
    document.getElementById("auth-container").style.display = "block";
    mostrarLogin();
}
