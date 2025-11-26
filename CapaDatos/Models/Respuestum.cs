using System;
using System.Collections.Generic;

namespace CapaDatos;

public partial class Respuestum
{
    public int IdRespuesta { get; set; }

    public int? IdUsuario { get; set; }

    public int IdEncuesta { get; set; }

    public DateTime FechaRespuesta { get; set; }

    public virtual ICollection<DetalleRespuestum> DetalleRespuesta { get; set; } = new List<DetalleRespuestum>();

    public virtual Encuestum IdEncuestaNavigation { get; set; } = null!;

    public virtual Usuario? IdUsuarioNavigation { get; set; }
}
