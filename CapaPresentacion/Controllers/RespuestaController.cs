using Microsoft.AspNetCore.Mvc;
using CapaNegocio;
using CapaDTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace CapaPresentacion
{
    [ApiController]
    [Route("api/[controller]")]
    public class RespuestaController : ControllerBase
    {
        private readonly RespuestaService _respuestaService;

        public RespuestaController(RespuestaService respuestaService)
        {
            _respuestaService = respuestaService;
        }

        // POST: api/Respuesta/registrar
        [HttpPost("registrar")]
public async Task<IActionResult> RegistrarRespuesta([FromBody] RespuestaConDetallesDTO datos)
{
    if (datos == null || datos.Respuesta == null || datos.Detalles == null)
        return BadRequest(new { success = false, mensaje = "Datos incompletos." });

    try
    {
        var resultado = await _respuestaService.RegistrarRespuesta(datos.Respuesta, datos.Detalles);

        if (resultado == "Respuesta registrada con éxito")
            return Ok(new { success = true, mensaje = resultado });
        else
            return BadRequest(new { success = false, mensaje = resultado });
    }
    catch (Exception ex)
    {
        return BadRequest(new { success = false, mensaje = ex.Message });
    }
}




        // GET: api/Respuesta/porEncuesta/5
        [HttpGet("porEncuesta/{idEncuesta}")]
        public async Task<IActionResult> ObtenerRespuestasPorEncuesta(int idEncuesta)
        {
            var respuestas = await _respuestaService.ObtenerRespuestasPorEncuesta(idEncuesta);
            return Ok(respuestas);
        }

        // GET: api/Respuesta/estadisticas/5
        [HttpGet("estadisticas/{idEncuesta}")]
        public async Task<IActionResult> ObtenerEstadisticas(int idEncuesta)
        {
            var estadisticas = await _respuestaService.ObtenerEstadisticas(idEncuesta);
            return Ok(estadisticas);
        }

        // GET: api/Respuesta/exportar/5/pdf
       [HttpGet("exportar/{idEncuesta}/{formato}")]
public async Task<IActionResult> ExportarResultados(int idEncuesta, string formato)
{
    if (formato != "pdf" && formato != "excel")
        return BadRequest("Formato no válido. Use 'pdf' o 'excel'");

    try
    {
        var datos = await _respuestaService.ExportarResultados(idEncuesta, formato);

        var generador = ReporteFactory.CrearReporte(formato);
        var archivo = await generador.GenerarReporte(datos);
        var contentType = generador.ObtenerContentType();
        var extension = generador.ObtenerExtension();

        var nombreArchivo = $"reporte_encuesta_{idEncuesta}.{extension}";
        return File(archivo, contentType, nombreArchivo);
    }
    catch (Exception ex)
    {
        return BadRequest(new { success = false, mensaje = ex.Message });
    }
}



        [HttpGet("porUsuario/{idUsuario}")]
public async Task<IActionResult> ObtenerRespuestasPorUsuario(int idUsuario)
{
    var respuestas = await _respuestaService.ObtenerRespuestasPorUsuario(idUsuario);
    if (respuestas == null || !respuestas.Any())
        return NotFound(new { mensaje = "No se encontraron respuestas para este usuario." });

    return Ok(respuestas);
}

    }

  
}