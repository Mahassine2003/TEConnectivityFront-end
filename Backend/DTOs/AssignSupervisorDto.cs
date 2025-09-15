using System.ComponentModel.DataAnnotations;

namespace TEConnectivity.IT.DTOs
{
    public class AssignSupervisorDto
    {
        [Required]
        public int SupervisorId { get; set; }
    }
} 