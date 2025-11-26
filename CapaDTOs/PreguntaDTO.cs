namespace CapaDTOs;

    public class PreguntaDTO
    {
        public int IdPregunta { get; set; }
        public string Titulo { get; set; } = null!;
        public string TipoPregunta { get; set; } = null!;
        public List<OpcionDTO> Opciones { get; set; } = new List<OpcionDTO>();
    }

