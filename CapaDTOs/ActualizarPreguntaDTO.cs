namespace CapaDTOs
{
    public class ActualizarPreguntaDTO
    {
        public int IdPregunta { get; set; }
        public string Texto { get; set; }
        public string TipoPregunta { get; set; }

        public List<OpcionDTO> Opciones { get; set; } 
    }
}
