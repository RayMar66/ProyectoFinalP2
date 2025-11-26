namespace CapaDTOs;
public class RespuestaConDetallesDTO
    {
        public RespuestaDTO Respuesta { get; set; }
        public List<DetalleRespuestaDTO> Detalles { get; set; }
        
    }