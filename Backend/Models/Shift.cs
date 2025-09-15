using System.ComponentModel.DataAnnotations;

namespace TEConnectivity.IT.Models
{
    public class Shift
    {
        public int Id { get; set; }
        
        [Required]
        [MaxLength(20)]
        public string Name { get; set; } = string.Empty;
        
        [Required]
        public int PlantId { get; set; }
        
        // Navigation property
        public Plant Plant { get; set; } = null!;
    }
}
