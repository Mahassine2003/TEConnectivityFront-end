using System.ComponentModel.DataAnnotations;

namespace TEConnectivity.IT.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string TEId { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Role { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string ContractType { get; set; } = string.Empty;

        [Required]
        public string StartDate { get; set; } = string.Empty;

        public string? EndDate { get; set; }

        [Required]
        [Range(0, 365)]
        public int SoldeDeConge { get; set; }

        [Required]
        [MaxLength(20)]
        public string AccountStatus { get; set; } = "Active";

        public int? SupervisorId { get; set; }

        // Navigation property
        public User? Supervisor { get; set; }
    }
} 