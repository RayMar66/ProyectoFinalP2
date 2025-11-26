using QuestPDF.Fluent;
using QuestPDF.Infrastructure;
using System.Collections.Generic;

namespace CapaNegocio
{
    public class ReportePDF : IReporte
    {
        public async Task<byte[]> GenerarReporte(object datos)
        {
            return await Task.Run(() =>
            {
                dynamic info = datos;

                var document = Document.Create(container =>
                {
                    container.Page(page =>
                    {
                        page.Margin(30);

                        page.Header().Text("Reporte de Encuesta")
                            .FontSize(20)
                            .Bold()
                            .AlignCenter();

                        page.Content().Column(column =>
                        {
                            column.Spacing(10);

                            // Información general
                            column.Item().Text($"Título: {info.encuesta.titulo}").Bold();
                            column.Item().Text($"Descripción: {info.encuesta.descripcion}");
                            column.Item().Text($"Fecha Creación: {info.encuesta.fechaCreacion}");
                            column.Item().Text($"Fecha Exportación: {info.encuesta.fechaExportacion}");

                            // Estadísticas generales
                            column.Item().PaddingTop(10).Text("Estadísticas generales").FontSize(16).Bold();
                            column.Item().Text($"Total de respuestas: {info.estadisticas["totalRespuestas"]}");

                            // Detalles por pregunta
                            column.Item().PaddingTop(10).Text("Detalles por pregunta").FontSize(16).Bold();

                            foreach (var pregunta in (IEnumerable<dynamic>)info.estadisticas["preguntas"])
                            {
                                var preguntaDict = pregunta as IDictionary<string, object>;

                                column.Item().PaddingTop(8).Text($"Pregunta: {preguntaDict["texto"]}").Bold();
                                column.Item().Text($"Tipo: {preguntaDict["tipoPregunta"]}");

                                if (preguntaDict["tipoPregunta"].ToString() == "Opción múltiple")
                                {
                                    if (preguntaDict.TryGetValue("opciones", out var opcionesObj) && opcionesObj != null)
                                    {
                                        var opciones = opcionesObj as IEnumerable<dynamic>;

                                        column.Item().Table(table =>
                                        {
                                            table.ColumnsDefinition(columns =>
                                            {
                                                columns.RelativeColumn();
                                                columns.ConstantColumn(50);
                                                columns.ConstantColumn(60);
                                            });

                                            table.Header(header =>
                                            {
                                                header.Cell().Element(CellStyle).Text("Opción").Bold();
                                                header.Cell().Element(CellStyle).Text("Conteo").Bold();
                                                header.Cell().Element(CellStyle).Text("% Selección").Bold();
                                            });

                                            foreach (var opcion in opciones)
                                            {
                                                var opcionDict = opcion as IDictionary<string, object>;

                                                string texto = opcionDict?.TryGetValue("texto", out var textoVal) == true ? textoVal?.ToString() ?? "-" : "-";
                                                string conteo = opcionDict?.TryGetValue("conteo", out var conteoVal) == true ? conteoVal?.ToString() ?? "0" : "0";
                                                string porcentaje = opcionDict?.TryGetValue("porcentaje", out var porcentajeVal) == true ? porcentajeVal?.ToString() ?? "0" : "0";

                                                table.Cell().Element(CellStyle).Text(texto);
                                                table.Cell().Element(CellStyle).Text(conteo);
                                                table.Cell().Element(CellStyle).Text($"{porcentaje}%");
                                            }
                                        });
                                    }
                                }
                                else if (preguntaDict.TryGetValue("estadisticas", out var estadisticasObj) && estadisticasObj != null)
                                {
                                    var estadisticas = estadisticasObj as IDictionary<string, object>;

                                    column.Item().Text($"Promedio: {estadisticas["promedio"]}");
                                    column.Item().Text($"Moda: {estadisticas["moda"]}");
                                    column.Item().Text($"Mediana: {estadisticas["mediana"]}");
                                    column.Item().Text($"Total respuestas: {estadisticas["totalRespuestas"]}");
                                }
                            }
                        });
                    });
                });

                return document.GeneratePdf();
            });
        }

        public string ObtenerContentType() => "application/pdf";

        public string ObtenerExtension() => "pdf";

        private static IContainer CellStyle(IContainer container) =>
            container.PaddingVertical(2).BorderBottom(1).BorderColor("#CCC");
    }
}
