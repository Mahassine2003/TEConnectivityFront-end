using System.ComponentModel.DataAnnotations;

namespace TEConnectivity.IT.Models
{
    public class Planning
    {
        public int Id { get; set; }
        
        [Required]
        public DateTime Date { get; set; }
        
        [Required]
        public int PlantId { get; set; }
        
        [Required]
        public int CreatedByAdminId { get; set; }
        
        // Navigation properties
        public Plant Plant { get; set; } = null!;
        public User CreatedByAdmin { get; set; } = null!;
        public List<ShiftAssignment> Assignments { get; set; } = new();
    }
}
