using Microsoft.EntityFrameworkCore;
using TEConnectivity.IT.Models;

namespace TEConnectivity.IT.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Plant> Plants { get; set; }
        public DbSet<Shift> Shifts { get; set; }
        public DbSet<Planning> Plannings { get; set; }
        public DbSet<ShiftAssignment> ShiftAssignments { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configuration pour User
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
                entity.Property(e => e.TEId).IsRequired().HasMaxLength(20);
                entity.Property(e => e.Role).IsRequired().HasMaxLength(20);
                entity.Property(e => e.ContractType).IsRequired().HasMaxLength(20);
                entity.Property(e => e.AccountStatus).IsRequired().HasMaxLength(20);

                // Configuration de la relation Supervisor
                entity.HasOne(e => e.Supervisor)
                      .WithMany()
                      .HasForeignKey(e => e.SupervisorId)
                      .OnDelete(DeleteBehavior.Restrict);

                // Index unique sur Email et TEId
                entity.HasIndex(e => e.Email).IsUnique();
                entity.HasIndex(e => e.TEId).IsUnique();
            });

            // Configuration pour Plant
            modelBuilder.Entity<Plant>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Code).IsRequired().HasMaxLength(10);
                entity.Property(e => e.Location).IsRequired().HasMaxLength(100);
            });

            // Configuration pour Shift
            modelBuilder.Entity<Shift>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(20);
                entity.Property(e => e.PlantId).IsRequired();

                // Relation avec Plant
                entity.HasOne(e => e.Plant)
                      .WithMany()
                      .HasForeignKey(e => e.PlantId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // Configuration pour Planning
            modelBuilder.Entity<Planning>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Date).IsRequired();
                entity.Property(e => e.PlantId).IsRequired();
                entity.Property(e => e.CreatedByAdminId).IsRequired();

                // Relation avec Plant
                entity.HasOne(e => e.Plant)
                      .WithMany()
                      .HasForeignKey(e => e.PlantId)
                      .OnDelete(DeleteBehavior.Cascade);

                // Relation avec User (Admin créateur)
                entity.HasOne(e => e.CreatedByAdmin)
                      .WithMany()
                      .HasForeignKey(e => e.CreatedByAdminId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            // Configuration pour ShiftAssignment
            modelBuilder.Entity<ShiftAssignment>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.UserId).IsRequired();
                entity.Property(e => e.ShiftId).IsRequired();
                entity.Property(e => e.Comment).HasMaxLength(500);

                // Relation avec User
                entity.HasOne(e => e.User)
                      .WithMany()
                      .HasForeignKey(e => e.UserId)
                      .OnDelete(DeleteBehavior.Cascade);

                // Relation avec Shift
                entity.HasOne(e => e.Shift)
                      .WithMany()
                      .HasForeignKey(e => e.ShiftId)
                      .OnDelete(DeleteBehavior.Cascade);

                // Relation avec Planning
                entity.HasOne(e => e.Planning)
                      .WithMany(e => e.Assignments)
                      .HasForeignKey(e => e.PlanningId)
                      .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }
} 