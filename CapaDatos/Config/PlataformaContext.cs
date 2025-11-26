using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace CapaDatos;

public partial class PlataformaContext : DbContext
{
    public PlataformaContext()
    {
    }

    public PlataformaContext(DbContextOptions<PlataformaContext> options)
        : base(options)
    {
    }

    public virtual DbSet<DetalleRespuestum> DetalleRespuesta { get; set; }

    public virtual DbSet<Encuestum> Encuesta { get; set; }

    public virtual DbSet<Opcion> Opcions { get; set; }

    public virtual DbSet<Preguntum> Pregunta { get; set; }

    public virtual DbSet<Respuestum> Respuesta { get; set; }

    public virtual DbSet<Usuario> Usuarios { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
#warning To protect potentially sensitive information in your connection string, you should move it out of source code. You can avoid scaffolding the connection string by using the Name= syntax to read it from configuration - see https://go.microsoft.com/fwlink/?linkid=2131148. For more guidance on storing connection strings, see https://go.microsoft.com/fwlink/?LinkId=723263.
        => optionsBuilder.UseSqlServer("Server=localhost;Database=plataforma;Integrated Security=true;Encrypt=false;TrustServerCertificate=true");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<DetalleRespuestum>(entity =>
        {
            entity.HasKey(e => e.IdDetalle).HasName("PK__DetalleR__B3E0CED3BE27B7FE");

            entity.Property(e => e.IdDetalle).HasColumnName("ID_Detalle");
            entity.Property(e => e.IdOpcion).HasColumnName("ID_Opcion");
            entity.Property(e => e.IdPregunta).HasColumnName("ID_Pregunta");
            entity.Property(e => e.IdRespuesta).HasColumnName("ID_Respuesta");

            entity.HasOne(d => d.IdOpcionNavigation).WithMany(p => p.DetalleRespuesta)
                .HasForeignKey(d => d.IdOpcion)
                .HasConstraintName("FK__DetalleRe__ID_Op__73BA3083");

            entity.HasOne(d => d.IdPreguntaNavigation).WithMany(p => p.DetalleRespuesta)
                .HasForeignKey(d => d.IdPregunta)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__DetalleRe__ID_Pr__72C60C4A");

            entity.HasOne(d => d.IdRespuestaNavigation).WithMany(p => p.DetalleRespuesta)
                .HasForeignKey(d => d.IdRespuesta)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__DetalleRe__ID_Re__71D1E811");
        });

        modelBuilder.Entity<Encuestum>(entity =>
        {
            entity.HasKey(e => e.IdEncuesta).HasName("PK__Encuesta__A5BA10C602CBE5EA");

            entity.Property(e => e.IdEncuesta).HasColumnName("ID_Encuesta");
            entity.Property(e => e.Activa).HasDefaultValue(true);
            entity.Property(e => e.FechaCreacion)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");
            entity.Property(e => e.FechaExpiracion).HasColumnType("datetime");
            entity.Property(e => e.IdUsuario).HasColumnName("ID_Usuario");
            entity.Property(e => e.Titulo).HasMaxLength(100);

            entity.HasOne(d => d.IdUsuarioNavigation).WithMany(p => p.Encuesta)
                .HasForeignKey(d => d.IdUsuario)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Encuesta__ID_Usu__6477ECF3");
        });

        modelBuilder.Entity<Opcion>(entity =>
        {
            entity.HasKey(e => e.IdOpcion).HasName("PK__Opcion__0EF19BC288254729");

            entity.ToTable("Opcion");

            entity.Property(e => e.IdOpcion).HasColumnName("ID_Opcion");
            entity.Property(e => e.IdPregunta).HasColumnName("ID_Pregunta");
            entity.Property(e => e.Texto).HasMaxLength(200);

            entity.HasOne(d => d.IdPreguntaNavigation).WithMany(p => p.Opcions)
                .HasForeignKey(d => d.IdPregunta)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Opcion__ID_Pregu__6A30C649");
        });

        modelBuilder.Entity<Preguntum>(entity =>
        {
            entity.HasKey(e => e.IdPregunta).HasName("PK__Pregunta__1034DF212F0D4AC6");

            entity.Property(e => e.IdPregunta).HasColumnName("ID_Pregunta");
            entity.Property(e => e.IdEncuesta).HasColumnName("ID_Encuesta");
            entity.Property(e => e.Texto).HasMaxLength(500);
            entity.Property(e => e.TipoPregunta).HasMaxLength(50);

            entity.HasOne(d => d.IdEncuestaNavigation).WithMany(p => p.Pregunta)
                .HasForeignKey(d => d.IdEncuesta)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Pregunta__ID_Enc__6754599E");
        });

        modelBuilder.Entity<Respuestum>(entity =>
        {
            entity.HasKey(e => e.IdRespuesta).HasName("PK__Respuest__B9382E8D51FD65BF");

            entity.Property(e => e.IdRespuesta).HasColumnName("ID_Respuesta");
            entity.Property(e => e.FechaRespuesta)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");
            entity.Property(e => e.IdEncuesta).HasColumnName("ID_Encuesta");
            entity.Property(e => e.IdUsuario).HasColumnName("ID_Usuario");

            entity.HasOne(d => d.IdEncuestaNavigation).WithMany(p => p.Respuesta)
                .HasForeignKey(d => d.IdEncuesta)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Respuesta__ID_En__6EF57B66");

            entity.HasOne(d => d.IdUsuarioNavigation).WithMany(p => p.Respuesta)
                .HasForeignKey(d => d.IdUsuario)
                .HasConstraintName("FK__Respuesta__ID_Us__6E01572D");
        });

        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.HasKey(e => e.IdUsuario).HasName("PK__Usuario__DE4431C5207CCC85");

            entity.ToTable("Usuario");

            entity.HasIndex(e => e.Correo, "UQ__Usuario__60695A19C11A4FD0").IsUnique();

            entity.Property(e => e.IdUsuario).HasColumnName("ID_Usuario");
            entity.Property(e => e.Clave).HasMaxLength(100);
            entity.Property(e => e.Correo).HasMaxLength(100);
            entity.Property(e => e.Nombre).HasMaxLength(100);
            entity.Property(e => e.Rol).HasMaxLength(20);
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
