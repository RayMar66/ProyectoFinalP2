using Microsoft.EntityFrameworkCore;
using OfficeOpenXml; // EPPlus
using CapaNegocio;
using CapaDatos;
using CapaNegocio.Singleton;
using QuestPDF.Infrastructure;


var builder = WebApplication.CreateBuilder(args);

QuestPDF.Settings.License = LicenseType.Community; 

ExcelPackage.License.SetNonCommercialPersonal("deme 10 puntos juan");

// 🔌 Base de datos
builder.Services.AddDbContext<PlataformaContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// 👨‍💼 Servicios
builder.Services.AddScoped<UsuarioService>();
builder.Services.AddScoped<EncuestaService>(); 
builder.Services.AddScoped<PreguntaService>();
builder.Services.AddScoped<OpcionService>();
builder.Services.AddScoped<RespuestaService>();

// 🔁 Singleton EmailService (config desde appsettings)
builder.Services.AddSingleton(provider =>
{
    var config = provider.GetRequiredService<IConfiguration>();
    return EmailService.GetInstancia(config);
});

// 🔐 Seguridad & Sesión
builder.Services.AddAuthorization();
builder.Services.AddHttpContextAccessor();
builder.Services.AddSession();
builder.Services.AddDistributedMemoryCache(); 

// 🌐 CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAllOrigins",
        builder => builder.AllowAnyOrigin()
                          .AllowAnyMethod()
                          .AllowAnyHeader());
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseSession();
app.UseCors("AllowAllOrigins");
app.UseAuthorization();
app.MapControllers();
app.Run();
