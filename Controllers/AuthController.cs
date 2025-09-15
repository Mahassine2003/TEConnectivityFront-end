using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using TEConnectivity.IT.Data;
using TEConnectivity.IT.DTOs;
using TEConnectivity.IT.Models;

namespace TEConnectivity.IT.Controllers
{
    [ApiController]
    [Route("auth")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;

        public AuthController(AppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginDto dto)
        {
            var user = _context.Users.FirstOrDefault(u => u.Email == dto.Email);

            if (user == null || user.PasswordHash != dto.Password)
                return Unauthorized("Email ou mot de passe incorrect");

            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(_config["Jwt:Key"]!);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim(ClaimTypes.Email, user.Email)
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddHours(6),
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256Signature
                )
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);

            return Ok(new
            {
                token = tokenHandler.WriteToken(token),
                role = user.Role,
                userId = user.Id
            });
        }

        [HttpPost("register")]
        public IActionResult Register([FromBody] RegisterDto dto)
        {
            if (dto.Role != "Admin")
                return BadRequest("Seuls les utilisateurs de rôle 'Admin' peuvent être créés via cette route.");

            if (_context.Users.Any(u => u.Email == dto.Email))
                return BadRequest("Un utilisateur avec cet email existe déjà.");

            var user = new User
            {
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                Email = dto.Email,
                TEId = dto.TeId,
                Role = dto.Role,
                PasswordHash = dto.Password, // 🔁 pas de hash
                ContractType = dto.ContractType,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                SoldeDeConge = dto.SoldeDeConge,
                AccountStatus = "Active"
            };

            _context.Users.Add(user);
            _context.SaveChanges();

            // ✅ Lier le superviseur à lui-même après insertion
            user.SupervisorId = user.Id;
            _context.SaveChanges();

            return Ok(new { message = "Admin créé avec succès." });
        }

        // API générique pour récupérer les informations de l'utilisateur connecté
        [HttpGet("me")]
        [Authorize]
        public IActionResult GetCurrentUser()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null) return Unauthorized();

            var userId = int.Parse(userIdClaim.Value);
            var user = _context.Users.FirstOrDefault(u => u.Id == userId);

            if (user == null) return NotFound();

            return Ok(new
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                TEId = user.TEId,
                ContractType = user.ContractType,
                StartDate = user.StartDate,
                EndDate = user.EndDate,
                SoldeDeConge = user.SoldeDeConge,
                Role = user.Role,
                AccountStatus = user.AccountStatus
            });
        }
    }
}
