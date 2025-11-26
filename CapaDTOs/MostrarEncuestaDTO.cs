namespace CapaDTOs;
public class MostrarEncuestaDto
{
    public int IdEncuesta { get; set; }
    public string Titulo { get; set; } = null!;
    public string? Descripcion { get; set; }
    public bool EsPublica { get; set; }
    public DateTime FechaCreacion { get; set; }
    public DateTime? FechaExpiracion { get; set; }
    public bool Activa { get; set; }

    public int TotalPreguntas { get; set; }
}
