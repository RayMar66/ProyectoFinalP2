using System;
using System.Collections.Generic;

namespace CapaDatos;

public partial class Usuario
{
    public int IdUsuario { get; set; }

    public string Nombre { get; set; } = null!;

    public string Correo { get; set; } = null!;

    public string Clave { get; set; } = null!;

    public string? Rol { get; set; }

    public virtual ICollection<Encuestum> Encuesta { get; set; } = new List<Encuestum>();

    public virtual ICollection<Respuestum> Respuesta { get; set; } = new List<Respuestum>();
}
