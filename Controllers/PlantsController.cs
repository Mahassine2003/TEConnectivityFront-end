using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TEConnectivity.IT.Data;
using TEConnectivity.IT.Models;

namespace TEConnectivity.IT.Controllers
{
    [ApiController]
    [Route("plants")]
    [AllowAnonymous] // Temporairement accessible sans authentification pour le développement
    public class PlantsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public PlantsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetPlants()
        {
            var plants = _context.Plants.Select(p => new
            {
                p.Id,
                p.Code,
                p.Location
            }).ToList();

            return Ok(plants);
        }
    }
}
