using EmployeeManagementSystem.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagementSystem.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Department> Departments => Set<Department>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Department>(entity =>
        {
            entity.Property(d => d.Name).HasMaxLength(100);
            entity.HasIndex(d => d.Name).IsUnique();
        });
    }
}