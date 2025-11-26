namespace CapaDTOs;
    public class DetalleRespuestaDTO
    {
        public int IdPregunta { get; set; }
        public int? IdOpcion { get; set; } // Usado en opciones múltiples
        public int? ValorEscala { get; set; } // Usado en escala de calificación

    }