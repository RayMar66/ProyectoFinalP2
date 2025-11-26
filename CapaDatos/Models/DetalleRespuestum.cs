using System;
using System.Collections.Generic;

namespace CapaDatos;

public partial class DetalleRespuestum
{
    public int IdDetalle { get; set; }

    public int IdRespuesta { get; set; }

    public int IdPregunta { get; set; }

    public int? IdOpcion { get; set; }

    public int? ValorEscala { get; set; }

    public virtual Opcion? IdOpcionNavigation { get; set; }

    public virtual Preguntum IdPreguntaNavigation { get; set; } = null!;

    public virtual Respuestum IdRespuestaNavigation { get; set; } = null!;
}
