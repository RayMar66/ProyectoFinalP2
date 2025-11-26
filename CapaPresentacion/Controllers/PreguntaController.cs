using Microsoft.AspNetCore.Mvc;
using CapaNegocio;
using CapaDatos;
using CapaDTOs;

namespace PlataformaEncuestas.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PreguntaController : ControllerBase
    {
        private readonly PreguntaService _preguntaService;

        public PreguntaController(PreguntaService preguntaService)
        {
            _preguntaService = preguntaService;
        }

        // POST: api/Pregunta/crear
        [HttpPost("crear")]
public IActionResult CrearPregunta([FromBody] CrearPreguntaDTO dto)
{
    if (dto == null || string.IsNullOrWhiteSpace(dto.Texto) || string.IsNullOrWhiteSpace(dto.TipoPregunta))
    {
        return BadRequest(new { mensaje = "Los campos 'texto' y 'tipoPregunta' son obligatorios." });
    }

    var creada = _preguntaService.CrearPregunta(dto.IdEncuesta, dto.Texto, dto.TipoPregunta, dto.Opciones);

    if (!creada)
        return BadRequest("Error al crear la pregunta. Verifica el tipo de pregunta.");

    return Ok("Pregunta creada correctamente");
}



        // GET: api/Pregunta/porEncuesta/5
        [HttpGet("porEncuesta/{idEncuesta}")]
        public IActionResult ObtenerPorEncuesta(int idEncuesta)
        {
            var preguntas = _preguntaService.ObtenerPreguntasPorEncuesta(idEncuesta);
            return Ok(preguntas);
        }

        [HttpPut("actualizar/{idPregunta}")]
public IActionResult ActualizarPregunta(int idPregunta, [FromBody] ActualizarPreguntaDTO dto)
{
    if (dto == null || string.IsNullOrWhiteSpace(dto.Texto) || string.IsNullOrWhiteSpace(dto.TipoPregunta))
    {
        return BadRequest("Datos incompletos");
    }

    var actualizado = _preguntaService.ActualizarPregunta(idPregunta, dto.Texto, dto.TipoPregunta, dto.Opciones);

    if (!actualizado)
        return NotFound("No se pudo actualizar la pregunta. Verifica los datos.");

    return Ok("Pregunta actualizada correctamente");
}



        // DELETE: api/Pregunta/eliminar/5
        [HttpDelete("eliminar/{idPregunta}")]
        public IActionResult EliminarPregunta(int idPregunta)
        {
            var eliminado = _preguntaService.EliminarPregunta(idPregunta);
            if (!eliminado)
                return NotFound("No se encontró la pregunta.");

            return Ok("Pregunta eliminada correctamente");
        }

        // GET: api/Pregunta/existe
        [HttpGet("existe")]
        public IActionResult PreguntaExiste(int idEncuesta, string texto)
        {
            var existe = _preguntaService.PreguntaExisteEnEncuesta(idEncuesta, texto);
            return Ok(new { existe });
        }
    }
}
