using Microsoft.AspNetCore.Mvc;
using CapaNegocio;
using CapaDatos;

namespace CapaPresentacion
{
    [ApiController]
    [Route("api/[controller]")]
    public class OpcionController : ControllerBase
    {
        private readonly OpcionService _opcionService;

        public OpcionController(OpcionService opcionService)
        {
            _opcionService = opcionService;
        }

        // POST: api/Opcion/crear
        [HttpPost("crear")]
        public IActionResult CrearOpcion(int idPregunta, string texto)
        {
            var creada = _opcionService.CrearOpcion(idPregunta, texto);
            if (!creada)
                return BadRequest("Error al crear la opción. Verifica los datos.");

            return Ok("Opción creada correctamente");
        }

        // GET: api/Opcion/porPregunta/5
        [HttpGet("porPregunta/{idPregunta}")]
        public IActionResult ObtenerPorPregunta(int idPregunta)
        {
            var opciones = _opcionService.ObtenerOpcionesPorPregunta(idPregunta);
            return Ok(opciones);
        }

        // PUT: api/Opcion/actualizar
        [HttpPut("actualizar")]
        public IActionResult ActualizarOpcion(int idOpcion, string nuevoTexto)
        {
            var actualizado = _opcionService.ActualizarOpcion(idOpcion, nuevoTexto);
            if (!actualizado)
                return NotFound("No se pudo actualizar la opción. Verifica los datos.");

            return Ok("Opción actualizada correctamente");
        }

        // DELETE: api/Opcion/eliminar/5
        [HttpDelete("eliminar/{idOpcion}")]
        public IActionResult EliminarOpcion(int idOpcion)
        {
            var eliminado = _opcionService.EliminarOpcion(idOpcion);
            if (!eliminado)
                return NotFound("No se encontró la opción.");

            return Ok("Opción eliminada correctamente");
        }

        // GET: api/Opcion/existe
        [HttpGet("existe")]
        public IActionResult OpcionExiste(int idPregunta, string texto)
        {
            var existe = _opcionService.OpcionExiste(idPregunta, texto);
            return Ok(new { existe });
        }
    }
}