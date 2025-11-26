using CapaDatos;
using CapaDTOs;
using Microsoft.EntityFrameworkCore;
using CapaNegocio.Singleton;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace CapaNegocio
{
    public class RespuestaService
    {
        private readonly PlataformaContext _context;
        private readonly EmailService _emailService;

        public RespuestaService(PlataformaContext context, EmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        // ⭐ Método PRO para registrar respuesta
        public async Task<string> RegistrarRespuesta(RespuestaDTO respuestaDTO, List<DetalleRespuestaDTO> detallesDTO)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var encuesta = await _context.Encuesta.FirstOrDefaultAsync(e => e.IdEncuesta == respuestaDTO.IdEncuesta);
                if (encuesta == null)
                    return "La encuesta no existe";

                if (!encuesta.Activa)
                    return "La encuesta no está activa";

                if (encuesta.FechaExpiracion != null && encuesta.FechaExpiracion < DateTime.Now)
                    return "La encuesta ha expirado";

                if (!encuesta.EsPublica && respuestaDTO.IdUsuario != null)
                {
                    var respuestaPrevia = await _context.Respuesta
                        .AnyAsync(r => r.IdEncuesta == respuestaDTO.IdEncuesta && r.IdUsuario == respuestaDTO.IdUsuario);

                    if (respuestaPrevia)
                        return "Este usuario ya ha respondido esta encuesta";
                }

                var respuesta = new Respuestum
                {
                    IdEncuesta = respuestaDTO.IdEncuesta,
                    IdUsuario = respuestaDTO.IdUsuario,
                    FechaRespuesta = DateTime.Now
                };

                _context.Respuesta.Add(respuesta);
                await _context.SaveChangesAsync();

                foreach (var detalleDTO in detallesDTO)
                {
                    // 🛡 Validaciones
                    var pregunta = await _context.Pregunta.FirstOrDefaultAsync(p => p.IdPregunta == detalleDTO.IdPregunta && p.IdEncuesta == respuestaDTO.IdEncuesta);
                    if (pregunta == null)
                        return $"Pregunta no encontrada (ID: {detalleDTO.IdPregunta})";

                    if (pregunta.TipoPregunta == "Opción múltiple" && detalleDTO.IdOpcion == null)
                        return $"Falta opción en la pregunta múltiple (ID: {detalleDTO.IdPregunta})";

                    if (pregunta.TipoPregunta == "Escala de calificación" && detalleDTO.ValorEscala == null)
                        return $"Falta valor de escala en la pregunta (ID: {detalleDTO.IdPregunta})";

                    var detalle = new DetalleRespuestum
                    {
                        IdRespuesta = respuesta.IdRespuesta,
                        IdPregunta = detalleDTO.IdPregunta,
                        IdOpcion = detalleDTO.IdOpcion,
                        ValorEscala = detalleDTO.ValorEscala
                    };
                    _context.DetalleRespuesta.Add(detalle);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                var admin = await _context.Usuarios.FirstOrDefaultAsync(u => u.IdUsuario == encuesta.IdUsuario);
                if (admin != null)
                {
                    await _emailService.EnviarNotificacionAsync(admin.Correo, encuesta.Titulo);
                }

                return "Respuesta registrada con éxito";
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return $"Error: {ex.Message}";
            }
        }

        // ✅ Obtener respuestas por encuesta
        public async Task<List<MostrarRespuestaDTO>> ObtenerRespuestasPorEncuesta(int idEncuesta)
        {
            return await _context.Respuesta
                .Where(r => r.IdEncuesta == idEncuesta)
                .Select(r => new MostrarRespuestaDTO
                {
                    IdRespuesta = r.IdRespuesta,
                    IdUsuario = r.IdUsuario ?? 0,
                    FechaRespuesta = r.FechaRespuesta,
                    Detalles = r.DetalleRespuesta.Select(d => new DetalleRespuestaDTO
                    {
                        IdPregunta = d.IdPregunta,
                        IdOpcion = d.IdOpcion,
                        ValorEscala = d.ValorEscala
                    }).ToList()
                }).ToListAsync();
        }

        public async Task<List<MostrarRespuestaDTO>> ObtenerRespuestasPorUsuario(int idUsuario)
        {
            return await _context.Respuesta
                .Where(r => r.IdUsuario == idUsuario)
                .Select(r => new MostrarRespuestaDTO
                {
                    IdRespuesta = r.IdRespuesta,
                    IdUsuario = r.IdUsuario ?? 0,
                    FechaRespuesta = r.FechaRespuesta,
                    Detalles = r.DetalleRespuesta.Select(d => new DetalleRespuestaDTO
                    {
                        IdPregunta = d.IdPregunta,
                        IdOpcion = d.IdOpcion,
                        ValorEscala = d.ValorEscala
                    }).ToList()
                }).ToListAsync();
        }

        // 📊 Estadísticas
        public async Task<Dictionary<string, object>> ObtenerEstadisticas(int idEncuesta)
{
    var estadisticas = new Dictionary<string, object>();
    var encuesta = await _context.Encuesta
        .Include(e => e.Pregunta)
        .ThenInclude(p => p.Opcions)
        .FirstOrDefaultAsync(e => e.IdEncuesta == idEncuesta);

    if (encuesta == null)
        return estadisticas;

    var totalRespuestas = await _context.Respuesta.CountAsync(r => r.IdEncuesta == idEncuesta);
    estadisticas.Add("totalRespuestas", totalRespuestas);

    var preguntasEstadisticas = new List<object>();

    foreach (var pregunta in encuesta.Pregunta)
    {
        var preguntaStats = new Dictionary<string, object>
        {
            { "idPregunta", pregunta.IdPregunta },
            { "texto", pregunta.Texto },
            { "tipoPregunta", pregunta.TipoPregunta }
        };

        bool agregarPregunta = false;

        if (pregunta.TipoPregunta == "Opción múltiple")
        {
            var opcionesStats = new List<Dictionary<string, object>>();

            foreach (var opcion in pregunta.Opcions)
            {
                var conteoOpcion = await _context.DetalleRespuesta
                    .CountAsync(d => d.IdPregunta == pregunta.IdPregunta && d.IdOpcion == opcion.IdOpcion);

                if (conteoOpcion > 0)
                    agregarPregunta = true;

                var porcentaje = totalRespuestas > 0 ? (conteoOpcion * 100.0 / totalRespuestas) : 0;

                opcionesStats.Add(new Dictionary<string, object>
                {
                    { "idOpcion", opcion.IdOpcion },
                    { "texto", opcion.Texto },
                    { "conteo", conteoOpcion },
                    { "porcentaje", Math.Round(porcentaje, 2) }
                });
            }

            preguntaStats.Add("opciones", opcionesStats);
        }
        else if (pregunta.TipoPregunta == "Escala de calificación")
        {
            var valores = await _context.DetalleRespuesta
                .Where(d => d.IdPregunta == pregunta.IdPregunta && d.ValorEscala.HasValue)
                .Select(d => d.ValorEscala.Value)
                .ToListAsync();

            if (valores.Any())
            {
                agregarPregunta = true;

                var promedio = valores.Average();
                var moda = valores
                    .GroupBy(v => v)
                    .OrderByDescending(g => g.Count())
                    .First().Key;

                valores.Sort();
                double mediana;
                int count = valores.Count;
                if (count % 2 == 0)
                    mediana = (valores[count / 2 - 1] + valores[count / 2]) / 2.0;
                else
                    mediana = valores[count / 2];

                preguntaStats.Add("estadisticas", new Dictionary<string, object>
                {
                    { "promedio", Math.Round(promedio, 2) },
                    { "moda", moda },
                    { "mediana", mediana },
                    { "totalRespuestas", valores.Count }
                });
            }
        }

        if (agregarPregunta)
        {
            preguntasEstadisticas.Add(preguntaStats);
        }
    }

    estadisticas.Add("preguntas", preguntasEstadisticas);
    return estadisticas;
}


        // 📁 Exportar resultados
        public async Task<object> ExportarResultados(int idEncuesta, string formato)
{
    var estadisticas = await ObtenerEstadisticas(idEncuesta);
    var encuesta = await _context.Encuesta.FirstOrDefaultAsync(e => e.IdEncuesta == idEncuesta);

    if (encuesta == null)
        throw new Exception("La encuesta no existe.");

    if (estadisticas == null || estadisticas.Count == 0 || 
        !estadisticas.ContainsKey("preguntas") || 
        !(estadisticas["preguntas"] is List<object> preguntas) || 
        preguntas.Count == 0)
    {
        throw new Exception("Esta encuesta no tiene datos para exportar.");
    }

    return new
    {
        encuesta = new
        {
            titulo = encuesta.Titulo,
            descripcion = encuesta.Descripcion,
            fechaCreacion = encuesta.FechaCreacion,
            fechaExportacion = DateTime.Now
        },
        estadisticas = estadisticas
    };
}

    }
}
