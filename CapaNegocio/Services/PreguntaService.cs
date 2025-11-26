    using CapaDatos;
    using System;
    using System.Collections.Generic;
    using System.Linq;
    using Microsoft.EntityFrameworkCore;

    namespace CapaNegocio
    {
        public class PreguntaService
        {
            private readonly PlataformaContext _context;

            public PreguntaService(PlataformaContext context)
            {
                _context = context;
            }

            // 1. Crear una nueva pregunta
            public bool CrearPregunta(int idEncuesta, string texto, string tipoPregunta, List<OpcionDTO> opciones)
            {
            if (string.IsNullOrEmpty(texto) || string.IsNullOrEmpty(tipoPregunta) ||
            !new[] { "Opción múltiple", "Escala de calificación" }.Contains(tipoPregunta))
            {
            return false;
            }

    // Crear la pregunta
            var pregunta = new Preguntum
            {
            IdEncuesta = idEncuesta,
            Texto = texto,
            TipoPregunta = tipoPregunta,
            Opcions = opciones?.Select(o => new Opcion
            {
            Texto = o.Texto
            }).ToList()
            };

            _context.Pregunta.Add(pregunta);
            _context.SaveChanges();

            return true;
            }

            // 2. Obtener todas las preguntas de una encuesta
            public List<Preguntum> ObtenerPreguntasPorEncuesta(int idEncuesta)
            {
                var preguntas = _context.Pregunta
                    .Where(p => p.IdEncuesta == idEncuesta)
                    .Include(p => p.Opcions)  // 👈 IMPORTANTE: incluir opciones
                    .ToList();

                return preguntas;
            }


            // 3. Actualizar una pregunta
            public bool ActualizarPregunta(int idPregunta, string nuevoTexto, string nuevoTipoPregunta, List<OpcionDTO> nuevasOpciones)
{
    var pregunta = _context.Pregunta
        .Include(p => p.Opcions)
        .FirstOrDefault(p => p.IdPregunta == idPregunta);

    if (pregunta == null)
        return false;

    if (!new[] { "Opción múltiple", "Escala de calificación" }.Contains(nuevoTipoPregunta))
        return false;

    // Actualizar texto y tipo de la pregunta
    pregunta.Texto = nuevoTexto;
    pregunta.TipoPregunta = nuevoTipoPregunta;

    // Opciones actuales en base de datos
    var opcionesExistentes = pregunta.Opcions.ToList();

    // Opciones que el usuario envió (las actuales)
    var nuevasOpcionesIds = nuevasOpciones
        .Where(o => o.IdOpcion != 0)
        .Select(o => o.IdOpcion)
        .ToList();

    // 1. Eliminar opciones que fueron borradas
    var opcionesAEliminar = opcionesExistentes
        .Where(opcion => !nuevasOpcionesIds.Contains(opcion.IdOpcion))
        .ToList();

    if (opcionesAEliminar.Any())
    {
        _context.Opcions.RemoveRange(opcionesAEliminar);
    }

    // 2. Actualizar opciones existentes
    foreach (var opcionExistente in opcionesExistentes)
    {
        var opcionDTO = nuevasOpciones.FirstOrDefault(o => o.IdOpcion == opcionExistente.IdOpcion);
        if (opcionDTO != null)
        {
            opcionExistente.Texto = opcionDTO.Texto;
        }
    }

    // 3. Agregar nuevas opciones (idOpcion == 0)
    var opcionesNuevas = nuevasOpciones.Where(o => o.IdOpcion == 0).ToList();
    foreach (var nueva in opcionesNuevas)
    {
        var nuevaOpcion = new Opcion
        {
            Texto = nueva.Texto,
            IdPregunta = pregunta.IdPregunta
        };
        _context.Opcions.Add(nuevaOpcion);
    }

    _context.SaveChanges();
    return true;
}



            // 4. Eliminar una pregunta
            public bool EliminarPregunta(int idPregunta)
{
    var pregunta = _context.Pregunta.FirstOrDefault(p => p.IdPregunta == idPregunta);
    if (pregunta == null)
    {
        return false;
    }

    // Eliminar las opciones relacionadas
    var opciones = _context.Opcions.Where(o => o.IdPregunta == idPregunta);
    _context.Opcions.RemoveRange(opciones);

    // Eliminar la pregunta
    _context.Pregunta.Remove(pregunta);
    _context.SaveChanges();
    return true;
}
            // 5. Validar si una pregunta ya existe en la encuesta
            public bool PreguntaExisteEnEncuesta(int idEncuesta, string texto)
            {
                return _context.Pregunta.Any(p => p.IdEncuesta == idEncuesta && p.Texto == texto);
            }
        }
    }
