using CapaDatos;
using CapaDTOs;

namespace CapaNegocio;

public class UsuarioService
{
    private readonly PlataformaContext _context;

    public UsuarioService (PlataformaContext context)
    {
        _context = context;
    }

    public string Registrar(RegistroDTO registroDTO)
    {
        var rolesValidos = new List<string> { "Admin", "Usuario" };

        if (!rolesValidos.Contains(registroDTO.Rol))
        {
            return "El rol no es valido. Los roles validos son: Admin, Usuario";
        }

        if (_context.Usuarios.Any(u => u.Correo == registroDTO.Correo))
        {
            return "El correo ya esta registrado";
        }

        var usuario = new Usuario
        {
            Nombre = registroDTO.Nombre,
            Correo = registroDTO.Correo,
            Clave = registroDTO.Clave,
            Rol = registroDTO.Rol
        };

        _context.Usuarios.Add(usuario);
        _context.SaveChanges();

        return "Usuario registrado con exito";
    }

    public Usuario Login (LoginDTO loginDTO)
    {
        var usuario = _context.Usuarios
        .FirstOrDefault(u => u.Correo ==  loginDTO.Correo && u.Clave == loginDTO.Clave);

        if (usuario == null)
        {
            throw new Exception("Usuario o contraseña incorrectos.");
        }

        return usuario;
    }

    public Usuario ObtenerUsuarioPorId(int idUsuario)
{
    return _context.Usuarios.FirstOrDefault(u => u.IdUsuario == idUsuario);
}

}
