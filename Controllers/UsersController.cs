using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TEConnectivity.IT.Data;
using TEConnectivity.IT.DTOs;
using TEConnectivity.IT.Models;

namespace TEConnectivity.IT.Controllers
{
    [ApiController]
    [Route("users")]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsersController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [AllowAnonymous]
        public IActionResult GetUsers([FromQuery] string? role)
        {
            var query = _context.Users.AsQueryable();
            
            if (!string.IsNullOrEmpty(role))
            {
                query = query.Where(u => u.Role == role);
            }

            var users = query.Select(u => new
            {
                u.Id,
                u.FirstName,
                u.LastName,
                u.Email,
                u.TEId,
                u.Role
            }).ToList();

            return Ok(users);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public IActionResult CreateUser([FromBody] UserCreateDto dto)
        {
            if (_context.Users.Any(u => u.Email == dto.Email))
                return BadRequest("Email already in use.");

            var user = new User
            {
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                TEId = dto.TEId,
                Email = dto.Email,
                PasswordHash = dto.Password, // À hasher plus tard
                Role = dto.Role, // Utiliser le rôle envoyé par le frontend
                ContractType = dto.ContractType,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                SoldeDeConge = dto.SoldeDeConge,
                AccountStatus = "Active"
            };

            _context.Users.Add(user);
            _context.SaveChanges();

            return Ok(new { message = "User created successfully." });
        }

        [HttpPut("{teId}")]
        [Authorize(Roles = "Admin")]
        public IActionResult UpdateUser(string teId, [FromBody] UserCreateDto dto)
        {
            var user = _context.Users.FirstOrDefault(u => u.TEId == teId);
            if (user == null) return NotFound("User not found.");

            user.FirstName = dto.FirstName;
            user.LastName = dto.LastName;
            user.Email = dto.Email;
            user.Role = dto.Role;
            user.ContractType = dto.ContractType;
            user.StartDate = dto.StartDate;
            user.EndDate = dto.EndDate;
            user.SoldeDeConge = dto.SoldeDeConge;
            
            // Ne modifier le mot de passe que s'il n'est pas vide ou différent de '********'
            if (!string.IsNullOrEmpty(dto.Password) && dto.Password != "********")
            {
                user.PasswordHash = dto.Password;
            }

            _context.SaveChanges();
            return Ok(new { message = "User updated successfully." });
        }

        [HttpDelete("{teId}")]
        [Authorize(Roles = "Admin")]
        public IActionResult DeleteUser(string teId)
        {
            var user = _context.Users.FirstOrDefault(u => u.TEId == teId);
            if (user == null) return NotFound("User not found.");

            _context.Users.Remove(user);
            _context.SaveChanges();
            return Ok(new { message = "User deleted successfully." });
        }

        [HttpPut("{teId}/supervisor")]
        [Authorize(Roles = "Admin")]
        public IActionResult AssignSupervisor(string teId, [FromBody] AssignSupervisorDto dto)
        {
            var user = _context.Users.FirstOrDefault(u => u.TEId == teId);
            var supervisor = _context.Users.FirstOrDefault(u => u.Id == dto.SupervisorId && u.Role == "Admin");

            if (user == null || supervisor == null)
                return NotFound("User or supervisor not found.");

            // Vérifier si ce superviseur est déjà assigné à ce technicien
            if (user.SupervisorId == dto.SupervisorId)
                return BadRequest("This supervisor is already assigned to this technician.");

            user.SupervisorId = dto.SupervisorId;
            _context.SaveChanges();

            return Ok(new { message = "Supervisor assigned successfully." });
        }

        [HttpGet("my-technicians")]
        [Authorize(Roles = "Admin")]
        public IActionResult GetMyTechnicians()
        {
            var currentUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(currentUserId))
                return Unauthorized();

            var technicians = _context.Users
                .Where(u => u.SupervisorId.ToString() == currentUserId && u.Role == "Technicien")
                .Select(u => new
                {
                    u.Id,
                    u.FirstName,
                    u.LastName,
                    u.Email,
                    u.TEId
                })
                .ToList();

            return Ok(technicians);
        }

        [HttpGet("technicians")]
        [AllowAnonymous]
        public IActionResult GetAllTechnicians()
        {
            var technicians = _context.Users
                .Where(u => u.Role == "Technicien")
                .Select(t => new {
                    t.Id,
                    t.FirstName,
                    t.LastName,
                    t.Email,
                    t.TEId
                })
                .ToList();

            return Ok(technicians);
        }

        [HttpGet("admins")]
        [AllowAnonymous]
        public IActionResult GetAllAdmins()
        {
            var admins = _context.Users
                .Where(u => u.Role == "Admin")
                .Select(a => new {
                    a.Id,
                    a.FirstName,
                    a.LastName,
                    a.Email,
                    a.TEId
                })
                .ToList();

            return Ok(admins);
        }

        [HttpGet("technicians/active")]
        [Authorize(Roles = "Admin")]
        public IActionResult GetActiveTechnicians()
        {
            var activeTechs = _context.Users
                .Where(u =>
                    u.Role == "Technicien" &&
                    u.AccountStatus == "Active"
                )
                .Select(u => new
                {
                    u.Id,
                    u.TEId,
                    u.FirstName,
                    u.LastName,
                    u.Email,
                    u.ContractType,
                    u.StartDate,
                    u.EndDate,
                    u.SupervisorId,
                    u.AccountStatus
                })
                .ToList();

            return Ok(activeTechs);
        }
    }
}