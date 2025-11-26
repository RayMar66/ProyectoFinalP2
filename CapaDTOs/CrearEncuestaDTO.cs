namespace CapaDTOs;
public class CrearEncuestaDto
{
    public string Titulo { get; set; } = null!;
    public string? Descripcion { get; set; }
    public bool EsPublica { get; set; }
    public DateTime? FechaExpiracion { get; set; }
}
