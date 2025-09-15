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
    [Route("leave-requests")]
    public class LeaveRequestsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public LeaveRequestsController(AppDbContext context)
        {
            _context = context;
        }

        // ✍️ Créer une demande de congé
        [HttpPost]
        [Authorize(Roles = "Technicien")]
        public IActionResult CreateRequest([FromBody] LeaveRequestCreateDto dto)
        {
            var technicianId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var request = new LeaveRequest
            {
                TechnicianId = technicianId,
                StartDate = dto.StartDate,
                Duration = dto.Duration,
                LeaveType = dto.LeaveType,
                UserComment = dto.UserComment,
                Status = "Pending"
            };

            _context.LeaveRequests.Add(request);
            _context.SaveChanges();

            return Ok(new { message = "Demande de congé créée avec succès." });
        }

        // 👀 Voir ses propres demandes
        [HttpGet("me")]
        [Authorize(Roles = "Technicien")]
        public IActionResult GetMyRequests()
        {
            var technicianId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var requests = _context.LeaveRequests
                .Where(r => r.TechnicianId == technicianId)
                .Select(r => new
                {
                    r.Id,
                    r.StartDate,
                    r.End,
                    r.Duration,
                    r.LeaveType,
                    r.Status,
                    r.SupervisorComment,
                    r.UserComment,
                    r.SubmittedAt
                })
                .ToList();

            return Ok(requests);
        }

        // 📜 Voir toutes les demandes (Admin)
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public IActionResult GetAllRequests()
        {
            var requests = _context.LeaveRequests
                .Include(r => r.Technician)
                .Select(r => new
                {
                    r.Id,
                    r.StartDate,
                    r.End,
                    r.Duration,
                    r.LeaveType,
                    r.Status,
                    r.SupervisorComment,
                    r.UserComment,
                    r.SubmittedAt,
                    Technician = r.Technician.FirstName + " " + r.Technician.LastName
                })
                .ToList();

            return Ok(requests);
        }

        // ✅ Valider / ❌ Rejeter une demande (par le superviseur uniquement)
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public IActionResult UpdateStatus(int id, [FromBody] LeaveRequestStatusDto dto)
        {
            var adminId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var request = _context.LeaveRequests
                .Include(r => r.Technician)
                .FirstOrDefault(r => r.Id == id);

            if (request == null)
                return NotFound("Demande non trouvée.");

            // Vérifie que cet admin est bien le superviseur du technicien
            if (request.Technician.SupervisorId != adminId)
                return Forbid("Seul le superviseur peut valider ou refuser la demande.");

            request.Status = dto.Status;
            request.SupervisorComment = dto.Comment;

            _context.SaveChanges();

            return Ok(new { message = "Statut mis à jour avec succès." });
        }
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public IActionResult GetMySupervisedRequests()
        {
            var adminId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var requests = _context.LeaveRequests
                .Include(r => r.Technician)
                .Where(r => r.Technician.SupervisorId == adminId) // 👈 Seules les demandes dont je suis superviseur
                .Select(r => new
                {
                    r.Id,
                    r.StartDate,
                    r.End,
                    r.Duration,
                    r.LeaveType,
                    r.Status,
                    r.SupervisorComment,
                    r.UserComment,
                    r.SubmittedAt,
                    Technician = r.Technician.FirstName + " " + r.Technician.LastName
                })
                .ToList();

            return Ok(requests);
        }
    }
}
