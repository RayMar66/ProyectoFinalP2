namespace CapaDTOs
{
    public class MostrarEncuestaConPreguntasDTO
    {
        public int IdEncuesta { get; set; }
        public string Titulo { get; set; } = null!;
        public string? Descripcion { get; set; }
        public bool EsPublica { get; set; }
        public DateTime FechaCreacion { get; set; }
        public DateTime? FechaExpiracion { get; set; }
        public bool Activa { get; set; }
        public List<PreguntaDTO> Preguntas { get; set; } = new List<PreguntaDTO>(); // Lista de preguntas con opciones
    }
}
