using CapaDatos;
using System.Collections.Generic;
using System.Linq;

namespace CapaNegocio
{
    public class OpcionService
    {
        private readonly PlataformaContext _context;

        public OpcionService(PlataformaContext context)
        {
            _context = context;
        }

        // 1. Crear una nueva opción para una pregunta
        public bool CrearOpcion(int idPregunta, string texto)
        {
            if (string.IsNullOrEmpty(texto))
                return false;

            // Verificar que la pregunta existe
            var pregunta = _context.Pregunta.FirstOrDefault(p => p.IdPregunta == idPregunta);
            if (pregunta == null)
                return false;

            // Crear la nueva opción
            var opcion = new Opcion
            {
                IdPregunta = idPregunta,
                Texto = texto
            };

            _context.Opcions.Add(opcion);
            _context.SaveChanges();
            return true;
        }

        // 2. Obtener todas las opciones de una pregunta
        public List<Opcion> ObtenerOpcionesPorPregunta(int idPregunta)
        {
            return _context.Opcions
                .Where(o => o.IdPregunta == idPregunta)
                .ToList();
        }

        // 3. Actualizar una opción
        public bool ActualizarOpcion(int idOpcion, string nuevoTexto)
        {
            var opcion = _context.Opcions.FirstOrDefault(o => o.IdOpcion == idOpcion);
            if (opcion == null)
                return false;

            opcion.Texto = nuevoTexto;
            _context.SaveChanges();
            return true;
        }

        // 4. Eliminar una opción
        public bool EliminarOpcion(int idOpcion)
        {
            var opcion = _context.Opcions.FirstOrDefault(o => o.IdOpcion == idOpcion);
            if (opcion == null)
                return false;

            _context.Opcions.Remove(opcion);
            _context.SaveChanges();
            return true;
        }

        // 5. Verificar si una opción existe
        public bool OpcionExiste(int idPregunta, string texto)
        {
            return _context.Opcions.Any(o => o.IdPregunta == idPregunta && o.Texto == texto);
        }
    }
}