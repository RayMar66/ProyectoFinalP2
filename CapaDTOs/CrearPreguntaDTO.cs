namespace CapaDTOs
{
    public class CrearPreguntaDTO
    {
        public int IdEncuesta { get; set; }
        public string Texto { get; set; } = null!;
        public string TipoPregunta { get; set; } = null!;
        public List<OpcionDTO> Opciones { get; set; } = new();
    }
}
