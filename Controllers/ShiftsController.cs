using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TEConnectivity.IT.Data;
using TEConnectivity.IT.Models;

namespace TEConnectivity.IT.Controllers
{
    [ApiController]
    [Route("shifts")]
    [AllowAnonymous] // Temporairement accessible sans authentification pour le développement
    public class ShiftsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ShiftsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetShifts([FromQuery] int? plantId)
        {
            var query = _context.Shifts.AsQueryable();
            
            if (plantId.HasValue)
            {
                query = query.Where(s => s.PlantId == plantId.Value);
            }

            var shifts = query.Select(s => new
            {
                s.Id,
                s.Name,
                s.PlantId
            }).ToList();

            return Ok(shifts);
        }
    }
}
