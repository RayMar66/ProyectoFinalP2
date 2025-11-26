
using CapaDTOs;
using CapaNegocio;
using Microsoft.AspNetCore.Mvc;

namespace CapaPresentacion;

 [ApiController]
 [Route("api/[controller]")]
 public class UsuarioController : ControllerBase 
 {
    private readonly UsuarioService _usuarioService;

    public UsuarioController (UsuarioService usuarioService)
    {
        _usuarioService = usuarioService;
    }

    [HttpPost("Registro")]

    public ActionResult<string> Registrar ([FromBody] RegistroDTO registroDTO)
    {
        if (registroDTO == null || string.IsNullOrWhiteSpace(registroDTO.Nombre) ||
        string.IsNullOrWhiteSpace(registroDTO.Correo) || string.IsNullOrWhiteSpace(registroDTO.Clave))
        {
            return BadRequest("Los datos del usuario son invalidos.");
        }

        var resultado = _usuarioService.Registrar(registroDTO);

        if (resultado == "El correo ya esta registrado")
        {
            return Conflict(resultado);
        }

        return Ok(resultado);
    }

    [HttpPost("Login")]

    public IActionResult Autenticar([FromBody] LoginDTO loginDTO)
    {
    if (loginDTO == null)
    {
        return BadRequest(new { mensaje = "No se recibió nada" });
    }

    if (string.IsNullOrWhiteSpace(loginDTO.Correo) || string.IsNullOrWhiteSpace(loginDTO.Clave))
    {
        return BadRequest(new { mensaje = "Correo y clave son requeridos." });
    }

    try
    {
        var usuario = _usuarioService.Login(loginDTO);

        HttpContext.Session.SetString("Correo", usuario.Correo);
        HttpContext.Session.SetInt32("UserId", usuario.IdUsuario);
        HttpContext.Session.SetString("Rol", usuario.Rol);

        return Ok(new
        {
            mensaje = "Usuario autenticado con éxito",
            usuario = new
            {
                id = usuario.IdUsuario,
                nombre = usuario.Nombre,
                correo = usuario.Correo,
                rol = usuario.Rol
            }
        });
    }
    catch (Exception ex)
    {
        return Unauthorized(new { mensaje = ex.Message });
    }
    }

[HttpGet("{id}")]
public IActionResult ObtenerUsuarioPorId(int id)
{
    var usuario = _usuarioService.ObtenerUsuarioPorId(id);
    if (usuario == null)
        return NotFound(new { mensaje = "Usuario no encontrado" });

    return Ok(usuario);
}


 }