using OfficeOpenXml;
using System.Collections.Generic;

namespace CapaNegocio
{
    public class ReporteExcel : IReporte
    {
        public async Task<byte[]> GenerarReporte(object datos)
        {
            return await Task.Run(() =>
            {
                using (var package = new ExcelPackage())
                {
                    var ws = package.Workbook.Worksheets.Add("Reporte");
                    dynamic info = datos;

                    // Información general
                    ws.Cells[1, 1].Value = "Título";
                    ws.Cells[1, 2].Value = info.encuesta?.titulo ?? "-";
                    ws.Cells[2, 1].Value = "Descripción";
                    ws.Cells[2, 2].Value = info.encuesta?.descripcion ?? "-";
                    ws.Cells[3, 1].Value = "Fecha Creación";
                    ws.Cells[3, 2].Value = info.encuesta?.fechaCreacion?.ToString("yyyy-MM-dd") ?? "-";
                    ws.Cells[4, 1].Value = "Fecha Exportación";
                    ws.Cells[4, 2].Value = info.encuesta?.fechaExportacion?.ToString("yyyy-MM-dd") ?? "-";

                    ws.Cells[6, 1].Value = "Total de respuestas";
                    ws.Cells[6, 2].Value = info.estadisticas?["totalRespuestas"] ?? 0;

                    int fila = 8;

                    if (info.estadisticas != null && info.estadisticas.ContainsKey("preguntas"))
                    {
                        foreach (var pregunta in (IEnumerable<dynamic>)info.estadisticas["preguntas"])
                        {
                            var preguntaDict = pregunta as IDictionary<string, object>;

                            ws.Cells[fila++, 1].Value = $"Pregunta: {preguntaDict?["texto"] ?? "-"}";
                            ws.Cells[fila++, 1].Value = $"Tipo: {preguntaDict?["tipoPregunta"] ?? "-"}";

                            if (preguntaDict?["tipoPregunta"]?.ToString() == "Opción múltiple")
                            {
                                ws.Cells[fila, 1].Value = "Opción";
                                ws.Cells[fila, 2].Value = "Conteo";
                                ws.Cells[fila, 3].Value = "Porcentaje";
                                fila++;

                                if (preguntaDict.TryGetValue("opciones", out var opcionesObj) && opcionesObj != null)
                                {
                                    foreach (var opcion in (IEnumerable<dynamic>)opcionesObj)
                                    {
                                        var opcionDict = opcion as IDictionary<string, object>;

                                        ws.Cells[fila, 1].Value = opcionDict != null && opcionDict.ContainsKey("texto") ? opcionDict["texto"]?.ToString() ?? "-" : "-";
                                        ws.Cells[fila, 2].Value = opcionDict != null && opcionDict.ContainsKey("conteo") ? opcionDict["conteo"]?.ToString() ?? "0" : "0";
                                        ws.Cells[fila, 3].Value = opcionDict != null && opcionDict.ContainsKey("porcentaje") ? $"{opcionDict["porcentaje"]?.ToString() ?? "0"}%" : "0%";
                                        fila++;
                                    }
                                }
                            }
                            else if (preguntaDict != null && preguntaDict.TryGetValue("estadisticas", out var estadisticasObj) && estadisticasObj != null)
                            {
                                var estadisticas = estadisticasObj as IDictionary<string, object>;

                                ws.Cells[fila++, 1].Value = $"Promedio: {estadisticas?["promedio"] ?? "-"}";
                                ws.Cells[fila++, 1].Value = $"Moda: {estadisticas?["moda"] ?? "-"}";
                                ws.Cells[fila++, 1].Value = $"Mediana: {estadisticas?["mediana"] ?? "-"}";
                                ws.Cells[fila++, 1].Value = $"Total respuestas: {estadisticas?["totalRespuestas"] ?? 0}";
                            }

                            fila++;
                        }
                    }

                    ws.Cells.AutoFitColumns();
                    return package.GetAsByteArray();
                }
            });
        }

        public string ObtenerContentType() => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

        public string ObtenerExtension() => "xlsx";
    }
}
