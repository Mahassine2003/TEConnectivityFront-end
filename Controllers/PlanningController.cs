using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using TEConnectivity.IT.Data;
using TEConnectivity.IT.DTOs;
using TEConnectivity.IT.Models;

namespace TEConnectivity.IT.Controllers
{
    [ApiController]
    [Route("planning")]
    [Authorize(Roles = "Admin")]
    public class PlanningController : ControllerBase
    {
        private readonly AppDbContext _context;

        public PlanningController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("generate-week")]
        public IActionResult GenerateWeeklyPlanning([FromBody] PlanningCreateDto dto, [FromQuery] bool overwrite = false)
        {
            var adminId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            // Vérifier si le planning existe déjà pour cette date et ce plant
            if (!overwrite && _context.Plannings.Any(p => p.Date.Date == dto.Date.Date && p.PlantId == dto.PlantId))
                return BadRequest("Un planning existe déjà pour cette date et ce plant. Utilisez overwrite=true pour écraser.");

            // Récupérer tous les shifts concernés par les affectations
            var shiftIds = dto.Assignments.Select(a => a.ShiftId).ToList();
            var shifts = _context.Shifts
                .Where(s => shiftIds.Contains(s.Id))
                .ToDictionary(s => s.Id, s => s);

            // Récupérer tous les utilisateurs concernés
            var userIds = dto.Assignments.Select(a => a.UserId).ToList();
            var users = _context.Users
                .Where(u => userIds.Contains(u.Id))
                .ToDictionary(u => u.Id, u => u);

            // Vérifier qu'au moins un Admin est affecté au shift "Admin"
            var shiftAdmin = shifts.Values.FirstOrDefault(s => s.Name == "Admin");
            if (shiftAdmin == null)
                return BadRequest("Le shift 'Admin' n'existe pas.");

            var adminDansShiftAdmin = dto.Assignments.Any(a =>
                a.ShiftId == shiftAdmin.Id &&
                users.ContainsKey(a.UserId) &&
                users[a.UserId].Role == "Admin");

            if (!adminDansShiftAdmin)
                return BadRequest("Au moins un Admin doit être affecté au shift 'Admin'.");

            // Validation des règles d'affectation par rôle
            foreach (var assignment in dto.Assignments)
            {
                if (!users.ContainsKey(assignment.UserId) || !shifts.ContainsKey(assignment.ShiftId))
                    return BadRequest($"Utilisateur ou shift invalide (UserId: {assignment.UserId}, ShiftId: {assignment.ShiftId})");

                var user = users[assignment.UserId];
                var shift = shifts[assignment.ShiftId];

                if (shift.Name == "Admin" && user.Role != "Admin")
                    return BadRequest($"Le shift 'Admin' ne peut être affecté qu'à un utilisateur Admin (UserId: {user.Id})");

                if ((shift.Name == "Morning" || shift.Name == "Afternoon" || shift.Name == "Night") && user.Role != "Technicien")
                    return BadRequest($"Le shift '{shift.Name}' ne peut être affecté qu'à un utilisateur Technicien (UserId: {user.Id})");
            }

            // Supprimer l'ancien planning si overwrite est true
            if (overwrite)
            {
                var existingPlanning = _context.Plannings.FirstOrDefault(p => p.Date.Date == dto.Date.Date && p.PlantId == dto.PlantId);
                if (existingPlanning != null)
                {
                    _context.Plannings.Remove(existingPlanning);
                    _context.SaveChanges();
                }
            }

            // Créer le planning
            var planning = new Planning
            {
                Date = dto.Date.Date,
                PlantId = dto.PlantId,
                CreatedByAdminId = adminId,
                Assignments = dto.Assignments.Select(a => new ShiftAssignment
                {
                    UserId = a.UserId,
                    ShiftId = a.ShiftId,
                    Comment = a.Comment
                }).ToList()
            };

            _context.Plannings.Add(planning);
            _context.SaveChanges();

            return Ok(new { message = "Planning hebdomadaire généré avec succès." });
        }

        [HttpPost]
        public IActionResult CreatePlanning([FromBody] PlanningCreateDto dto)
        {
            var adminId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            // Vérifier si le planning existe déjà pour cette date et ce plant
            if (_context.Plannings.Any(p => p.Date.Date == dto.Date.Date && p.PlantId == dto.PlantId))
                return BadRequest("Un planning existe déjà pour cette date et ce plant.");

            // Récupérer tous les shifts concernés par les affectations
            var shiftIds = dto.Assignments.Select(a => a.ShiftId).ToList();
            var shifts = _context.Shifts
                .Where(s => shiftIds.Contains(s.Id))
                .ToDictionary(s => s.Id, s => s);

            // Récupérer tous les utilisateurs concernés
            var userIds = dto.Assignments.Select(a => a.UserId).ToList();
            var users = _context.Users
                .Where(u => userIds.Contains(u.Id))
                .ToDictionary(u => u.Id, u => u);

            // Vérifier qu’au moins un Admin est affecté au shift "Admin"
            var shiftAdmin = shifts.Values.FirstOrDefault(s => s.Name == "Admin");
            if (shiftAdmin == null)
                return BadRequest("Le shift 'Admin' n'existe pas.");

            var adminDansShiftAdmin = dto.Assignments.Any(a =>
                a.ShiftId == shiftAdmin.Id &&
                users.ContainsKey(a.UserId) &&
                users[a.UserId].Role == "Admin");

            if (!adminDansShiftAdmin)
                return BadRequest("Au moins un Admin doit être affecté au shift 'Admin'.");

            // Validation des règles d’affectation par rôle
            foreach (var assignment in dto.Assignments)
            {
                if (!users.ContainsKey(assignment.UserId) || !shifts.ContainsKey(assignment.ShiftId))
                    return BadRequest($"Utilisateur ou shift invalide (UserId: {assignment.UserId}, ShiftId: {assignment.ShiftId})");

                var user = users[assignment.UserId];
                var shift = shifts[assignment.ShiftId];

                if (shift.Name == "Admin" && user.Role != "Admin")
                    return BadRequest($"Le shift 'Admin' ne peut être affecté qu’à un utilisateur Admin (UserId: {user.Id})");

                if ((shift.Name == "Morning" || shift.Name == "Afternoon" || shift.Name == "Night") && user.Role != "Technicien")
                    return BadRequest($"Le shift '{shift.Name}' ne peut être affecté qu’à un utilisateur Technicien (UserId: {user.Id})");
            }

            // Créer le planning
            var planning = new Planning
            {
                Date = dto.Date.Date,
                PlantId = dto.PlantId,
                CreatedByAdminId = adminId,
                Assignments = dto.Assignments.Select(a => new ShiftAssignment
                {
                    UserId = a.UserId,
                    ShiftId = a.ShiftId,
                    Comment = a.Comment
                }).ToList()
            };

            _context.Plannings.Add(planning);
            _context.SaveChanges();

            return Ok(new { message = "Planning créé avec succès." });
        }

        [HttpGet]
        public IActionResult GetAllPlannings()
        {
            var plannings = _context.Plannings
                .Include(p => p.Plant)
                .Include(p => p.Assignments)
                    .ThenInclude(a => a.User)
                .Include(p => p.Assignments)
                    .ThenInclude(a => a.Shift)
                .Select(p => new
                {
                    p.Id,
                    p.Date,
                    Plant = p.Plant.Location,
                    Assignments = p.Assignments.Select(a => new
                    {
                        a.User.FirstName,
                        a.User.LastName,
                        a.User.Role,
                        Shift = a.Shift.Name,
                        a.Comment
                    }).ToList()
                })
                .ToList();

            return Ok(plannings);
        }
        [HttpGet("daily")]
        public IActionResult GetDailyPlanning([FromQuery] DateTime date, [FromQuery] int plantId)
        {
            var planning = _context.Plannings
                .Include(p => p.Plant)
                .Include(p => p.Assignments)
                    .ThenInclude(a => a.User)
                .Include(p => p.Assignments)
                    .ThenInclude(a => a.Shift)
                .FirstOrDefault(p => p.Date.Date == date.Date && p.PlantId == plantId);

            if (planning == null)
                return NotFound("Aucun planning trouvé pour cette date et ce plant.");

            return Ok(new
            {
                planning.Id,
                planning.Date,
                Plant = planning.Plant.Location,
                Assignments = planning.Assignments.Select(a => new
                {
                    a.User.FirstName,
                    a.User.LastName,
                    a.User.Role,
                    Shift = a.Shift.Name,
                    a.Comment
                }).ToList()
            });
        }
        [HttpGet("/planning/user/{userId}")]
        [Authorize(Roles = "Admin")]
        public IActionResult GetPlanningByUser(int userId)
        {
            var planning = _context.Plannings
                .Include(p => p.Assignments)
                .ThenInclude(a => a.User)
                .Include(p => p.Plant)
                .Where(p => p.Assignments.Any(a => a.UserId == userId))
                .ToList();

            return Ok(planning);
        }

        [HttpGet("/planning/plant/{plantId}")]
        [Authorize(Roles = "Admin")]
        public IActionResult GetPlanningByPlant(int plantId, [FromQuery] DateTime? from, [FromQuery] DateTime? to)
        {
            var query = _context.Plannings.Include(p => p.Assignments).Where(p => p.PlantId == plantId);

            if (from.HasValue) query = query.Where(p => p.Date >= from);
            if (to.HasValue) query = query.Where(p => p.Date <= to);

            return Ok(query.ToList());
        }

    }
}
