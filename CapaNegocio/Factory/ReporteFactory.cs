namespace CapaNegocio;

public class ReporteFactory
    {
        public static IReporte CrearReporte(string tipo)
        {
            switch (tipo.ToLower())
            {
                case "pdf":
                    return new ReportePDF();
                case "excel":
                    return new ReporteExcel();
                default:
                    throw new ArgumentException("Tipo de reporte no soportado");
            }
        }
    }
