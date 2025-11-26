using Microsoft.Extensions.Configuration;
using System.Net;
using System.Net.Mail;

namespace CapaNegocio.Singleton
{
    public class EmailService
    {
        private static EmailService _instancia;
        private static readonly object _lock = new();
        private readonly IConfiguration _config;

        private EmailService(IConfiguration config)
        {
            _config = config;
        }

        public static EmailService GetInstancia(IConfiguration config)
        {
            if (_instancia == null)
            {
                lock (_lock)
                {
                    if (_instancia == null)
                    {
                        _instancia = new EmailService(config);
                    }
                }
            }
            return _instancia;
        }

        public async Task EnviarNotificacionAsync(string correoDestino, string tituloEncuesta)
        {
            try
            {
                var smtp = _config["Email:SmtpServer"];
                var puerto = int.Parse(_config["Email:Puerto"]);
                var usuario = _config["Email:Usuario"];
                var clave = _config["Email:Password"];
                var usarSsl = bool.Parse(_config["Email:UsarSsl"]);

                using var cliente = new SmtpClient(smtp, puerto)
                {
                    EnableSsl = usarSsl,
                    UseDefaultCredentials = false,
                    Credentials = new NetworkCredential(usuario, clave)
                };

                var mensaje = new MailMessage
                {
                    From = new MailAddress(usuario, "Plataforma de Encuestas"),
                    Subject = $"Nueva respuesta a tu encuesta: {tituloEncuesta}",
                    Body = $"Has recibido una nueva respuesta en la encuesta '{tituloEncuesta}'\nFecha: {DateTime.Now}",
                    IsBodyHtml = false
                };

                mensaje.To.Add(correoDestino);
                await cliente.SendMailAsync(mensaje);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al enviar correo: {ex.Message}");
            }
        }
    }
}
