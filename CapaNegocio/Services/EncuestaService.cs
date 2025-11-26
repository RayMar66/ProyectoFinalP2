using CapaDatos;
using CapaDTOs;

namespace CapaNegocio
{
   public class EncuestaService 
   {
    private readonly PlataformaContext _context;

    public EncuestaService(PlataformaContext context)
    {
        _context = context;
    }

    public string CrearEncuesta(CrearEncuestaDto crearEncuestaDto, int idUsuario)
    {
    if (string.IsNullOrEmpty(crearEncuestaDto.Titulo))
    {
        return "El título no puede estar vacío";
    }

    if (crearEncuestaDto.FechaExpiracion != null && crearEncuestaDto.FechaExpiracion < DateTime.Now)
    {
        return "La fecha de expiración no puede ser menor a la fecha actual";
    }

    var encuesta = new Encuestum
    {
        Titulo = crearEncuestaDto.Titulo,
        Descripcion = crearEncuestaDto.Descripcion,
        EsPublica = crearEncuestaDto.EsPublica,
        FechaExpiracion = crearEncuestaDto.FechaExpiracion,
        FechaCreacion = DateTime.Now,
        Activa = true,
        IdUsuario = idUsuario
    };

    _context.Encuesta.Add(encuesta);
    _context.SaveChanges();

    return encuesta.IdEncuesta.ToString();
    }

    public List<MostrarEncuestaDto> ObtenerEncuestas(int idUsuario)
    {
    var encuestas = _context.Encuesta
        .Where(e => e.IdUsuario == idUsuario)
        .Select(e => new MostrarEncuestaDto
        {
            IdEncuesta = e.IdEncuesta,
            Titulo = e.Titulo,
            Descripcion = e.Descripcion,
            EsPublica = e.EsPublica,
            FechaCreacion = e.FechaCreacion,
            FechaExpiracion = e.FechaExpiracion,
            Activa = e.Activa,
            TotalPreguntas = _context.Pregunta.Count(p => p.IdEncuesta == e.IdEncuesta)

        })
        .ToList();

    return encuestas;
    }

    public bool ActualizarEncuesta(MostrarEncuestaDto dto)
{
    var encuesta = _context.Encuesta.FirstOrDefault(e => e.IdEncuesta == dto.IdEncuesta);
    if (encuesta == null) return false;

    encuesta.Titulo = dto.Titulo;
    encuesta.Descripcion = dto.Descripcion;
    encuesta.EsPublica = dto.EsPublica;
    encuesta.FechaExpiracion = dto.FechaExpiracion;
    encuesta.Activa = dto.Activa;

    _context.SaveChanges();
    return true;
}

public MostrarEncuestaDto ObtenerEncuestaPorId(int idEncuesta)
{
    var e = _context.Encuesta.FirstOrDefault(enc => enc.IdEncuesta == idEncuesta);
    if (e == null) return null;

    return new MostrarEncuestaDto
    {
        IdEncuesta = e.IdEncuesta,
        Titulo = e.Titulo,
        Descripcion = e.Descripcion,
        EsPublica = e.EsPublica,
        FechaCreacion = e.FechaCreacion,
        FechaExpiracion = e.FechaExpiracion,
        Activa = e.Activa,
        TotalPreguntas = _context.Pregunta.Count(p => p.IdEncuesta == e.IdEncuesta)

    };
}

public bool EliminarEncuesta(int idEncuesta, int idAdmin)
{
    var encuesta = _context.Encuesta.FirstOrDefault(e => e.IdEncuesta == idEncuesta && e.IdUsuario == idAdmin);
    if (encuesta == null)
        return false;

    // 1. Primero: cargar las preguntas
    var preguntas = _context.Pregunta.Where(p => p.IdEncuesta == idEncuesta).ToList();

    foreach (var pregunta in preguntas)
    {
        // 2. Opciones de cada pregunta
        var opciones = _context.Opcions.Where(o => o.IdPregunta == pregunta.IdPregunta).ToList();

        foreach (var opcion in opciones)
        {
            // 3. Eliminar detalles que usan esa opción
            var detallesPorOpcion = _context.DetalleRespuesta.Where(d => d.IdOpcion == opcion.IdOpcion).ToList();
            _context.DetalleRespuesta.RemoveRange(detallesPorOpcion);
        }

        _context.Opcions.RemoveRange(opciones);
    }

    // 4. Respuestas que pertenecen a esta encuesta
    var respuestas = _context.Respuesta.Where(r => r.IdEncuesta == idEncuesta).ToList();

    foreach (var respuesta in respuestas)
    {
        // 5. Detalles asociados a cada respuesta
        var detallesPorRespuesta = _context.DetalleRespuesta.Where(d => d.IdRespuesta == respuesta.IdRespuesta).ToList();
        _context.DetalleRespuesta.RemoveRange(detallesPorRespuesta);
    }

    _context.Respuesta.RemoveRange(respuestas);

    // 6. Eliminar preguntas
    _context.Pregunta.RemoveRange(preguntas);

    // 7. Finalmente eliminar la encuesta
    _context.Encuesta.Remove(encuesta);

    _context.SaveChanges();
    return true;
}



public List<MostrarEncuestaDto> ObtenerEncuestasPrivadasPorUsuario(int idUsuario)
{
    var encuestasRespondidasIds = _context.Respuesta
        .Where(r => r.IdUsuario == idUsuario)
        .Select(r => r.IdEncuesta)
        .Distinct()
        .ToList();

    var encuestas = _context.Encuesta
        .Where(e => e.EsPublica == false 
                    && e.Activa == true 
                    && !encuestasRespondidasIds.Contains(e.IdEncuesta))
        .Select(e => new MostrarEncuestaDto
        {
            IdEncuesta = e.IdEncuesta,
            Titulo = e.Titulo,
            Descripcion = e.Descripcion,
            EsPublica = e.EsPublica,
            FechaCreacion = e.FechaCreacion,
            FechaExpiracion = e.FechaExpiracion,
            Activa = e.Activa,
            TotalPreguntas = _context.Pregunta.Count(p => p.IdEncuesta == e.IdEncuesta)
        })
        .ToList();

    return encuestas;
}



public MostrarEncuestaDto ObtenerEncuestaPublicaPorId(int idEncuesta)
{
    var encuesta = _context.Encuesta
        .FirstOrDefault(e => e.IdEncuesta == idEncuesta && e.EsPublica && e.Activa);

    if (encuesta == null)
        return null;

    return new MostrarEncuestaDto
    {
        IdEncuesta = encuesta.IdEncuesta,
        Titulo = encuesta.Titulo,
        Descripcion = encuesta.Descripcion,
        EsPublica = encuesta.EsPublica,
        FechaCreacion = encuesta.FechaCreacion,
        FechaExpiracion = encuesta.FechaExpiracion,
        Activa = encuesta.Activa,
        TotalPreguntas = encuesta.Pregunta.Count()

    };
}



    } 
}