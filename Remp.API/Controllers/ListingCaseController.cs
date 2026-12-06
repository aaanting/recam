using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Remp.DataAccess.Data;
using Remp.Models.Entities;
using Remp.Service.DTOs;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using FluentValidation;

namespace Remp.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ListingCaseController : ControllerBase
    {
        private RempDbContext _dbContext;
        private readonly IValidator<ListingCaseCreateDto> _createValidator;
        private readonly IValidator<ListingCaseUpdateDto> _updateValidator;

        public ListingCaseController(
            RempDbContext rempDb,
            IValidator<ListingCaseCreateDto> createValidator,
            IValidator<ListingCaseUpdateDto> updateValidator)
        {
            _dbContext = rempDb;
            _createValidator = createValidator;
            _updateValidator = updateValidator;
        }

        [Authorize]
        [HttpGet]
        public ActionResult GetAllListingCases()
        {
            // Get the signed-in user's id from the token
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            // Include the assigned agents so the list can show the client name
            var query = _dbContext.ListingCases
                .Include(l => l.Agents)
                .Where(l => !l.IsDeleted);

            if (User.IsInRole("Admin"))
            {
                // Admin: cases created by this photography company
                query = query.Where(l => l.UserId == userId);
            }
            else
            {
                // Agent: cases assigned to this agent
                query = query.Where(l => l.Agents.Any(a => a.Id == userId));
            }

            var listingCases = query.ToList();

            return Ok(listingCases);
        }

        [HttpGet("{id}")]
        public ActionResult GetListingCaseDetailsById(int id)
        {
            var listingCase = _dbContext.ListingCases.FirstOrDefault(l => !l.IsDeleted && l.Id == id);
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }
            return Ok(listingCase);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public ActionResult CreateListingCase([FromBody] ListingCaseCreateDto listingCaseCreateDto)
        {
            var validation = _createValidator.Validate(listingCaseCreateDto);
            if (!validation.IsValid)
            {
                return BadRequest(validation.Errors);
            }

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var user = _dbContext.Users.FirstOrDefault(u => u.Id == userId && !u.IsDeleted);
            if (user == null)
            {
                return BadRequest("User not found");
            }

            var listingCase = new ListingCase
            {
                Title = listingCaseCreateDto.Title,
                Description = listingCaseCreateDto.Description,
                Street = listingCaseCreateDto.Street,
                City = listingCaseCreateDto.City,
                State = listingCaseCreateDto.State,
                Postcode = listingCaseCreateDto.Postcode,
                Longitude = listingCaseCreateDto.Longitude,
                Latitude = listingCaseCreateDto.Latitude,
                Price = listingCaseCreateDto.Price,
                Bedrooms = listingCaseCreateDto.Bedrooms,
                Bathrooms = listingCaseCreateDto.Bathrooms,
                Garages = listingCaseCreateDto.Garages,
                FloorArea = listingCaseCreateDto.FloorArea,
                PropertyType = listingCaseCreateDto.PropertyType,
                SaleCategory = listingCaseCreateDto.SaleCategory,
                ServiceStaff = listingCaseCreateDto.ServiceStaff,
                ScheduleStart = listingCaseCreateDto.ScheduleStart,
                ScheduleEnd = listingCaseCreateDto.ScheduleEnd,
                HasPhotography = listingCaseCreateDto.HasPhotography,
                HasFloorPlan = listingCaseCreateDto.HasFloorPlan,
                HasVideography = listingCaseCreateDto.HasVideography,
                HasVRTour = listingCaseCreateDto.HasVRTour,
                UserId = userId,
                Agents = new List<Agent>()
            };

            // assign the chosen client (agent) to the new listing case
            if (!string.IsNullOrEmpty(listingCaseCreateDto.AgentId))
            {
                // the agent must belong to this admin's photography company
                var agent = _dbContext.Agents.FirstOrDefault(a =>
                    a.Id == listingCaseCreateDto.AgentId &&
                    a.PhotographyCompanies.Any(c => c.Id == userId));
                if (agent == null)
                {
                    return BadRequest("Agent not found");
                }

                listingCase.Agents.Add(agent);
            }

            _dbContext.ListingCases.Add(listingCase);
            _dbContext.SaveChanges();
            return Created($"GetListingCaseDetailsById/{listingCase.Id}", listingCase);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{listingCaseId}")]
        public ActionResult UpdateListingCase(int listingCaseId, [FromBody] ListingCaseUpdateDto listingCaseUpdateDto)
        {
            var validation = _updateValidator.Validate(listingCaseUpdateDto);
            if (!validation.IsValid)
            {
                return BadRequest(validation.Errors);
            }

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var listingCase = _dbContext.ListingCases
                .FirstOrDefault(l => l.Id == listingCaseId && l.UserId == userId && !l.IsDeleted);
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            listingCase.SaleCategory = listingCaseUpdateDto.SaleCategory;
            listingCase.PropertyType = listingCaseUpdateDto.PropertyType;
            listingCase.Bedrooms = listingCaseUpdateDto.Bedrooms;
            listingCase.Bathrooms = listingCaseUpdateDto.Bathrooms;
            listingCase.Garages = listingCaseUpdateDto.Garages;
            listingCase.FloorArea = listingCaseUpdateDto.FloorArea;

            _dbContext.SaveChanges();
            return Ok(listingCase);
        }

        //delete listing case
        [HttpDelete("{listingCaseId}")]
        public ActionResult DeleteListingCase(int listingCaseId)
        {
            var listingCase = _dbContext.ListingCases.FirstOrDefault(l => l.Id == listingCaseId && !l.IsDeleted);
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }
            listingCase.IsDeleted = true;
            _dbContext.SaveChanges();
            return NoContent();
        }

        // get the agents assigned to a listing case
        [Authorize(Roles = "Admin")]
        [HttpGet("{listingCaseId}/agents")]
        public ActionResult GetListingCaseAgents(int listingCaseId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var listingCaseExists = _dbContext.ListingCases
                .Any(l => l.Id == listingCaseId && l.UserId == userId && !l.IsDeleted);
            if (!listingCaseExists)
            {
                return NotFound("Listing case not found");
            }

            var agents = _dbContext.Agents
                .Where(a => a.ListingCases.Any(l => l.Id == listingCaseId))
                .Select(a => new
                {
                    a.Id,
                    a.AgentFirstName,
                    a.AgentLastName,
                    a.CompanyName,
                    a.AvatarUrl,
                    a.User.Email
                })
                .ToList();

            return Ok(agents);
        }

        // assign an agent to a listing case
        [Authorize(Roles = "Admin")]
        [HttpPost("{listingCaseId}/agents")]
        public ActionResult AssignAgentToListingCase(int listingCaseId, [FromBody] AssignAgentDto assignAgentDto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var listingCase = _dbContext.ListingCases
                .Include(l => l.Agents)
                .FirstOrDefault(l => l.Id == listingCaseId && l.UserId == userId && !l.IsDeleted);
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            var agent = _dbContext.Agents.FirstOrDefault(a => a.Id == assignAgentDto.AgentId);
            if (agent == null)
            {
                return NotFound("Agent not found");
            }

            if (listingCase.Agents.Any(a => a.Id == agent.Id))
            {
                return BadRequest("Agent is already assigned to this listing case");
            }

            listingCase.Agents.Add(agent);
            _dbContext.SaveChanges();

            return Ok("Agent assigned successfully");
        }

    }
}
