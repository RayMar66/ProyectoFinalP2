namespace CapaDTOs;
    public class MostrarRespuestaDTO
    {
        public int IdRespuesta { get; set; }
        public int IdUsuario { get; set; }
        public DateTime FechaRespuesta { get; set; }
        public List<DetalleRespuestaDTO> Detalles { get; set; } = new List<DetalleRespuestaDTO>();
    }

