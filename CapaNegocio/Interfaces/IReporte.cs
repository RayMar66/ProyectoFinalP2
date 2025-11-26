
    namespace CapaNegocio;

        public interface IReporte
        {
            Task<byte[]> GenerarReporte(object datos);
            string ObtenerContentType();
            string ObtenerExtension();
        }

        