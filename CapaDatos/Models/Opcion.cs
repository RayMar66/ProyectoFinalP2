using System;
using System.Collections.Generic;

namespace CapaDatos;

public partial class Opcion
{
    public int IdOpcion { get; set; }

    public int IdPregunta { get; set; }

    public string Texto { get; set; } = null!;

    public virtual ICollection<DetalleRespuestum> DetalleRespuesta { get; set; } = new List<DetalleRespuestum>();

    public virtual Preguntum IdPreguntaNavigation { get; set; } = null!;
}
