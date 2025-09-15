using System.ComponentModel.DataAnnotations;

namespace TEConnectivity.IT.Models
{
    public class Plant
    {
        public int Id { get; set; }
        
        [Required]
        [MaxLength(10)]
        public string Code { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(100)]
        public string Location { get; set; } = string.Empty;
    }
}
