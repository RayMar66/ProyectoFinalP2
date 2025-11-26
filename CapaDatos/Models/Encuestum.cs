using System;
using System.Collections.Generic;

namespace CapaDatos;

public partial class Encuestum
{
    public int IdEncuesta { get; set; }

    public string Titulo { get; set; } = null!;

    public string? Descripcion { get; set; }

    public bool EsPublica { get; set; }

    public DateTime FechaCreacion { get; set; }

    public DateTime? FechaExpiracion { get; set; }

    public bool Activa { get; set; }

    public int IdUsuario { get; set; }

    public virtual Usuario IdUsuarioNavigation { get; set; } = null!;

    public virtual ICollection<Preguntum> Pregunta { get; set; } = new List<Preguntum>();

    public virtual ICollection<Respuestum> Respuesta { get; set; } = new List<Respuestum>();
}
