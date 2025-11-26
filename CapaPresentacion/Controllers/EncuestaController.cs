        using CapaDTOs;
        using CapaNegocio;
        using Microsoft.AspNetCore.Mvc;

        namespace CapaPresentacion;



        [ApiController]
        [Route("api/[controller]")]
        public class EncuestaController : ControllerBase
        {
            private readonly EncuestaService _encuestaService;
            private readonly UsuarioService _usuarioService;


            public EncuestaController(EncuestaService encuestaService, UsuarioService usuarioService)
            {
                _encuestaService = encuestaService;
                _usuarioService = usuarioService;

            }

            [HttpPost("CrearEncuesta")]
    public ActionResult<string> CrearEncuesta([FromBody] CrearEncuestaDto crearEncuestaDto)
    {
        if (!Request.Headers.TryGetValue("X-User-Id", out var userIdHeader) || !int.TryParse(userIdHeader, out int idAdmin))
        {
            return Unauthorized(new { mensaje = "Usuario no autenticado" });
        }

        var usuario = _usuarioService.ObtenerUsuarioPorId(idAdmin); // O buscás directo en el contexto si no tenés esto
        if (usuario == null || usuario.Rol != "Admin")
        {
            return Forbid("No tienes permiso para crear encuestas");
        }

        var id = _encuestaService.CrearEncuesta(crearEncuestaDto, idAdmin);
        return Ok(new { mensaje = "Encuesta creada correctamente", idEncuesta = id });
    }


            [HttpGet("ObtenerEncuestas")]
            public ActionResult<List<MostrarEncuestaDto>> ObtenerEncuestas()
            {
                if (!Request.Headers.TryGetValue("X-User-Id", out var userIdHeader) || !int.TryParse(userIdHeader, out int idAdmin))
                {
                    return Unauthorized(new { mensaje = "Usuario no autenticado" });
                }

                var encuestas = _encuestaService.ObtenerEncuestas(idAdmin);
                return Ok(encuestas);
            }

            [HttpGet("{idEncuesta}")]
    public ActionResult<MostrarEncuestaDto> ObtenerEncuestaPorId(int idEncuesta)
    {
        var encuesta = _encuestaService.ObtenerEncuestaPorId(idEncuesta);

        if (encuesta == null)
            return NotFound(new { mensaje = "Encuesta no encontrada" });

        return Ok(encuesta);
    }


    [HttpPut("actualizar")]
    public IActionResult ActualizarEncuesta([FromBody] MostrarEncuestaDto dto)
    {
        if (dto == null || string.IsNullOrWhiteSpace(dto.Titulo))
            return BadRequest("Datos inválidos");

        var actualizado = _encuestaService.ActualizarEncuesta(dto);
        if (!actualizado)
            return NotFound("Encuesta no encontrada");

        return Ok(new { mensaje = "Encuesta actualizada correctamente" });
    }

    [HttpDelete("BorrarEncuesta/{idEncuesta}")]
    public IActionResult EliminarEncuesta(int idEncuesta)
    {
        if (!Request.Headers.TryGetValue("X-User-Id", out var userIdHeader) || !int.TryParse(userIdHeader, out int idAdmin))
        {
            return Unauthorized(new { mensaje = "Usuario no autenticado" });
        }

        var usuario = _usuarioService.ObtenerUsuarioPorId(idAdmin);
        if (usuario == null || usuario.Rol != "Admin")
        {
            return Forbid("No tienes permiso para eliminar encuestas");
        }

        var eliminado = _encuestaService.EliminarEncuesta(idEncuesta, idAdmin);
        if (!eliminado)
        {
            return NotFound(new { mensaje = "Encuesta no encontrada o no tienes permisos para eliminarla" });
        }

        return Ok(new { mensaje = "Encuesta eliminada correctamente" });
    }


    [HttpGet("privadas")]
    public ActionResult<List<MostrarEncuestaDto>> ObtenerEncuestasPrivadas()
    {
        if (!Request.Headers.TryGetValue("X-User-Id", out var userIdHeader) || !int.TryParse(userIdHeader, out int idUsuario))
        {
            return Unauthorized(new { mensaje = "Usuario no autenticado" });
        }

        var usuario = _usuarioService.ObtenerUsuarioPorId(idUsuario);
        if (usuario == null)
        {
            return NotFound(new { mensaje = "Usuario no encontrado" });
        }

        var encuestas = _encuestaService.ObtenerEncuestasPrivadasPorUsuario(idUsuario);
        return Ok(encuestas);
    }

    [HttpGet("publica/{idEncuesta}")]
public ActionResult<MostrarEncuestaDto> ObtenerEncuestaPublicaPorId(int idEncuesta)
{
    var encuesta = _encuestaService.ObtenerEncuestaPublicaPorId(idEncuesta);

    if (encuesta == null)
        return NotFound(new { mensaje = "Encuesta pública no encontrada" });

    return Ok(encuesta);
}
    


    }
