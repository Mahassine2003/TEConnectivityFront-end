using System.ComponentModel.DataAnnotations;

namespace TEConnectivity.IT.DTOs
{
    public class UserCreateDto
    {
        [Required]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string TEId { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;

        [Required]
        public string Role { get; set; } = string.Empty;

        [Required]
        public string ContractType { get; set; } = string.Empty;

        [Required]
        public string StartDate { get; set; } = string.Empty;

        public string? EndDate { get; set; }

        [Required]
        [Range(0, 365)]
        public int SoldeDeConge { get; set; }
    }
} 