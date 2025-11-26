using System;
using System.Collections.Generic;

namespace CapaDatos;

public partial class Preguntum
{
    public int IdPregunta { get; set; }

    public int IdEncuesta { get; set; }

    public string Texto { get; set; } = null!;

    public string TipoPregunta { get; set; } = null!;

    public virtual ICollection<DetalleRespuestum> DetalleRespuesta { get; set; } = new List<DetalleRespuestum>();

    public virtual Encuestum IdEncuestaNavigation { get; set; } = null!;

    public virtual ICollection<Opcion> Opcions { get; set; } = new List<Opcion>();
}
