using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Remp.DataAccess.Data;
using System.Security.Claims;

namespace Remp.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private RempDbContext _dbContext;

        public UserController(RempDbContext rempDb)
        {
            _dbContext = rempDb;
        }

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public ActionResult GetAllUsers()
        {
            var users = _dbContext.Users
                .Select(u => new { u.Id, u.Email })
                .ToList();

            return Ok(users);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("search")]
        public ActionResult GetAgentByEmail([FromQuery] string? email)
        {
            if (string.IsNullOrWhiteSpace(email))
            {
                return BadRequest("Email cannot be empty.");
            }
            var agent = _dbContext.Agents.FirstOrDefault(a => a.User.Email == email);
            if (agent == null)
            {
                return NotFound("Agent not found");
            }
            return Ok(agent);
        }

        //Get current user
        [Authorize]
        [HttpGet("me")]
        public IActionResult GetCurrentUser()
        {
            string? userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            string? email = User.FindFirstValue(ClaimTypes.Email);

            return Ok(new { Id = userId, Email = email });
        }

    }
}
