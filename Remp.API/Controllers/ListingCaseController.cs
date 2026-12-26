using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Remp.DataAccess.Data;
using Remp.Models.Entities;
using Remp.Models.Enums;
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
        private static readonly string[] SectionIds =
        {
            "description", "photos", "floor-plans", "video", "vr-tour", "location", "contacts"
        };

        private RempDbContext _dbContext;
        private readonly IValidator<ListingCaseCreateDto> _createValidator;
        private readonly IValidator<ListingCaseUpdateDto> _updateValidator;
        private readonly IValidator<ListingCaseOrderDetailsUpdateDto> _orderDetailsValidator;

        public ListingCaseController(
            RempDbContext rempDb,
            IValidator<ListingCaseCreateDto> createValidator,
            IValidator<ListingCaseUpdateDto> updateValidator,
            IValidator<ListingCaseOrderDetailsUpdateDto> orderDetailsValidator)
        {
            _dbContext = rempDb;
            _createValidator = createValidator;
            _updateValidator = updateValidator;
            _orderDetailsValidator = orderDetailsValidator;
        }

        [Authorize]
        [HttpGet]
        public ActionResult GetAllListingCases()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var query = _dbContext.ListingCases
                .Include(l => l.Agents)
                .Where(l => !l.IsDeleted);

            if (User.IsInRole("Admin"))
            {
                query = query.Where(l => l.UserId == userId);
            }
            else
            {
                query = query.Where(l => l.Agents.Any(a => a.Id == userId));
            }

            var listingCases = query.ToList();

            return Ok(listingCases);
        }

        [Authorize(Roles = "Admin,Agent")]
        [HttpGet("{id}")]
        public ActionResult GetListingCaseDetailsById(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var listingCase = _dbContext.ListingCases.FirstOrDefault(l => l.Id == id && !l.IsDeleted
                && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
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


            if (!string.IsNullOrEmpty(listingCaseCreateDto.AgentId))
            {
                var agent = FindCompanyAgent(listingCaseCreateDto.AgentId, userId);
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

        [Authorize(Roles = "Admin,Agent")]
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
                .FirstOrDefault(l => l.Id == listingCaseId && !l.IsDeleted
                    && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            listingCase.Street = listingCaseUpdateDto.Street;
            listingCase.City = listingCaseUpdateDto.City;
            listingCase.State = listingCaseUpdateDto.State;
            listingCase.Postcode = listingCaseUpdateDto.Postcode;
            listingCase.SaleCategory = listingCaseUpdateDto.SaleCategory;
            listingCase.PropertyType = listingCaseUpdateDto.PropertyType;
            listingCase.Bedrooms = listingCaseUpdateDto.Bedrooms;
            listingCase.Bathrooms = listingCaseUpdateDto.Bathrooms;
            listingCase.Garages = listingCaseUpdateDto.Garages;
            listingCase.FloorArea = listingCaseUpdateDto.FloorArea;

            _dbContext.SaveChanges();
            return Ok(listingCase);
        }

        [Authorize(Roles = "Admin,Agent")]
        [HttpPatch("{listingCaseId}/layout")]
        public ActionResult UpdateSectionLayout(int listingCaseId, [FromBody] SectionLayoutUpdateDto layoutDto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var hasEverySection = layoutDto.SectionOrder.Count == SectionIds.Length
                && SectionIds.All(id => layoutDto.SectionOrder.Contains(id));
            if (!hasEverySection)
            {
                return BadRequest("Section order must contain every section once.");
            }

            var listingCase = _dbContext.ListingCases
                .FirstOrDefault(l => l.Id == listingCaseId && !l.IsDeleted
                    && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            listingCase.SectionOrder = layoutDto.SectionOrder;
            listingCase.HiddenSections = SectionIds.Where(id => layoutDto.HiddenSections.Contains(id)).ToList();
            _dbContext.SaveChanges();

            return NoContent();
        }

        [Authorize(Roles = "Admin,Agent")]
        [HttpPatch("{listingCaseId}/description")]
        public ActionResult UpdateDescription(int listingCaseId, [FromBody] ListingCaseDescriptionUpdateDto descriptionDto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var listingCase = _dbContext.ListingCases
                .FirstOrDefault(l => l.Id == listingCaseId && !l.IsDeleted
                    && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            var description = (descriptionDto.Description ?? "").Trim();
            if (description.Length > 2000)
            {
                return BadRequest("Description cannot be longer than 2000 characters.");
            }

            listingCase.Description = description;
            _dbContext.SaveChanges();
            return Ok(listingCase);
        }

        [Authorize(Roles = "Admin")]
        [HttpPatch("{listingCaseId}/status")]
        public ActionResult UpdateStatus(int listingCaseId, [FromBody] ListingCaseStatusUpdateDto statusDto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var listingCase = _dbContext.ListingCases
                .Include(l => l.MediaAssets)
                .FirstOrDefault(l => l.Id == listingCaseId && l.UserId == userId && !l.IsDeleted);
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            var isNextStep =
                (listingCase.ListcaseStatus == ListcaseStatus.Scheduled && statusDto.Status == ListcaseStatus.Pending) ||
                (listingCase.ListcaseStatus == ListcaseStatus.Pending && statusDto.Status == ListcaseStatus.Delivered);
            if (!isNextStep)
            {
                return BadRequest($"Cannot change status from {listingCase.ListcaseStatus} to {statusDto.Status}.");
            }

            if (statusDto.Status == ListcaseStatus.Pending)
            {
                var uploadedTypes = listingCase.MediaAssets
                    .Where(m => !m.IsDeleted)
                    .Select(m => m.MediaType)
                    .ToList();

                var missing = new List<string>();
                if (listingCase.HasPhotography && !uploadedTypes.Contains(MediaType.Photo))
                {
                    missing.Add("Photography");
                }
                if (listingCase.HasFloorPlan && !uploadedTypes.Contains(MediaType.FloorPlan))
                {
                    missing.Add("Floor Plan");
                }
                if (listingCase.HasVideography && !uploadedTypes.Contains(MediaType.Videography))
                {
                    missing.Add("Videography");
                }
                if (listingCase.HasVRTour && !uploadedTypes.Contains(MediaType.VRTour))
                {
                    missing.Add("VR Tour");
                }

                if (missing.Count > 0)
                {
                    return BadRequest($"Please upload media for: {string.Join(", ", missing)}.");
                }
            }

            listingCase.ListcaseStatus = statusDto.Status;
            _dbContext.SaveChanges();
            return Ok(listingCase);
        }

        [Authorize(Roles = "Admin,Agent")]
        [HttpPost("{listingCaseId}/publish")]
        public ActionResult Publish(int listingCaseId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var listingCase = _dbContext.ListingCases
                .FirstOrDefault(l => l.Id == listingCaseId && !l.IsDeleted
                    && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            if (listingCase.ListcaseStatus == ListcaseStatus.Scheduled)
            {
                return BadRequest("Cannot publish before the media is delivered.");
            }

            listingCase.ListcaseStatus = ListcaseStatus.Delivered;
            _dbContext.SaveChanges();

            return Ok(listingCase);
        }

        [AllowAnonymous]
        [HttpGet("{listingCaseId}/public")]
        public ActionResult<PublicPropertyDto> GetPublicProperty(int listingCaseId)
        {
            var listingCase = _dbContext.ListingCases
                .FirstOrDefault(l => l.Id == listingCaseId && !l.IsDeleted
                    && l.ListcaseStatus == ListcaseStatus.Delivered);
            if (listingCase == null)
            {
                return NotFound("Property not found");
            }

            var media = _dbContext.MediaAssets
                .Where(m => m.ListingCaseId == listingCaseId && !m.IsDeleted)
                .OrderBy(m => m.UploadedAt)
                .Select(m => new MediaAssetDto
                {
                    Id = m.Id,
                    MediaType = m.MediaType,
                    MediaUrl = m.MediaUrl,
                    UploadedAt = m.UploadedAt,
                    IsSelect = m.IsSelect,
                    IsHero = m.IsHero
                })
                .ToList();

            var contacts = _dbContext.CaseContacts
                .Where(c => c.ListingCaseId == listingCaseId && c.IsSelected)
                .Select(c => new PublicContactDto
                {
                    ContactId = c.ContactId,
                    FirstName = c.FirstName,
                    LastName = c.LastName,
                    CompanyName = c.CompanyName,
                    ProfileUrl = c.ProfileUrl,
                    Email = c.Email,
                    PhoneNumber = c.PhoneNumber
                })
                .ToList();

            var cover = media.FirstOrDefault(m => m.IsHero)
                ?? media.FirstOrDefault(m => m.MediaType == MediaType.Videography)
                ?? media.FirstOrDefault(m => m.MediaType == MediaType.FloorPlan)
                ?? media.FirstOrDefault(m => m.MediaType == MediaType.Photo);

            if (media.Any(m => m.MediaType == MediaType.Photo && m.IsSelect))
            {
                media.RemoveAll(m => m.MediaType == MediaType.Photo && !m.IsSelect);
            }

            var hidden = listingCase.HiddenSections;
            if (hidden.Contains("photos"))
            {
                media.RemoveAll(m => m.MediaType == MediaType.Photo);
            }
            if (hidden.Contains("floor-plans"))
            {
                media.RemoveAll(m => m.MediaType == MediaType.FloorPlan);
            }
            if (hidden.Contains("video"))
            {
                media.RemoveAll(m => m.MediaType == MediaType.Videography);
            }
            if (hidden.Contains("vr-tour"))
            {
                media.RemoveAll(m => m.MediaType == MediaType.VRTour);
            }
            if (hidden.Contains("contacts"))
            {
                contacts.Clear();
            }

            return Ok(new PublicPropertyDto
            {
                Id = listingCase.Id,
                Description = hidden.Contains("description") ? null : listingCase.Description,
                Street = listingCase.Street,
                City = listingCase.City,
                State = listingCase.State,
                Postcode = listingCase.Postcode,
                PropertyType = listingCase.PropertyType,
                SaleCategory = listingCase.SaleCategory,
                Bedrooms = listingCase.Bedrooms,
                Bathrooms = listingCase.Bathrooms,
                Garages = listingCase.Garages,
                FloorArea = listingCase.FloorArea,
                SectionOrder = listingCase.SectionOrder,
                HiddenSections = hidden,
                Cover = cover,
                MediaAssets = media,
                Contacts = contacts
            });
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{listingCaseId}/order-details")]
        public ActionResult UpdateOrderDetails(int listingCaseId, [FromBody] ListingCaseOrderDetailsUpdateDto orderDetailsDto)
        {
            var validation = _orderDetailsValidator.Validate(orderDetailsDto);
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
                .Include(l => l.Agents)
                .FirstOrDefault(l => l.Id == listingCaseId && l.UserId == userId && !l.IsDeleted);
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            var newAgent = FindCompanyAgent(orderDetailsDto.AgentId, userId);
            if (newAgent == null)
            {
                return BadRequest("Agent not found");
            }

            if (!listingCase.Agents.Any(a => a.Id == newAgent.Id))
            {
                listingCase.Agents.Clear();
                listingCase.Agents.Add(newAgent);
            }

            listingCase.Street = orderDetailsDto.Street;
            listingCase.City = orderDetailsDto.City;
            listingCase.State = orderDetailsDto.State;
            listingCase.Postcode = orderDetailsDto.Postcode;
            listingCase.ServiceStaff = orderDetailsDto.ServiceStaff;
            listingCase.ScheduleStart = orderDetailsDto.ScheduleStart;
            listingCase.ScheduleEnd = orderDetailsDto.ScheduleEnd;
            listingCase.HasPhotography = orderDetailsDto.HasPhotography;
            listingCase.HasFloorPlan = orderDetailsDto.HasFloorPlan;
            listingCase.HasVideography = orderDetailsDto.HasVideography;
            listingCase.HasVRTour = orderDetailsDto.HasVRTour;

            _dbContext.SaveChanges();
            return Ok(listingCase);
        }

        private Agent? FindCompanyAgent(string agentId, string userId)
        {
            return _dbContext.Agents.FirstOrDefault(a =>
                a.Id == agentId &&
                a.PhotographyCompanies.Any(c => c.Id == userId));
        }

        //delete listing case
        [Authorize(Roles = "Admin")]
        [HttpDelete("{listingCaseId}")]
        public ActionResult DeleteListingCase(int listingCaseId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var listingCase = _dbContext.ListingCases
                .FirstOrDefault(l => l.Id == listingCaseId && l.UserId == userId && !l.IsDeleted);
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

            var agent = FindCompanyAgent(assignAgentDto.AgentId, userId);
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
