using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Remp.DataAccess.Data;
using Remp.Models.Entities;
using Remp.Service.DTOs;
using Remp.Service.Interfaces;
using System.Security.Claims;

namespace Remp.API.Controllers
{
    [Authorize(Roles = "Admin,Agent")]
    [Route("api/[controller]")]
    [ApiController]
    public class CaseContactController : ControllerBase
    {
        private const long MaxPhotoSize = 5 * 1024 * 1024;
        private static readonly string[] PhotoExtensions = { ".jpg", ".jpeg", ".png" };

        private RempDbContext _dbContext;
        private readonly IFileStorageService _fileStorage;

        public CaseContactController(RempDbContext rempDb, IFileStorageService fileStorage)
        {
            _dbContext = rempDb;
            _fileStorage = fileStorage;
        }

        [HttpPost("photo")]
        public async Task<ActionResult> UploadPhoto(IFormFile file)
        {
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!PhotoExtensions.Contains(extension))
            {
                return BadRequest("Only .jpg and .png photos are allowed.");
            }

            if (file.Length == 0 || file.Length > MaxPhotoSize)
            {
                return BadRequest("Photo must be smaller than 5MB.");
            }

            using var stream = file.OpenReadStream();
            var url = await _fileStorage.SaveAsync(stream, file.FileName, file.ContentType, "contacts");
            return Ok(new { url });
        }

        [HttpGet("{id}")]
        public ActionResult GetCaseContactById(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var caseContact = _dbContext.CaseContacts.FirstOrDefault(c => c.ContactId == id
                && !c.ListingCase.IsDeleted
                && (c.ListingCase.UserId == userId || c.ListingCase.Agents.Any(a => a.Id == userId)));
            if (caseContact == null)
            {
                return NotFound();
            }
            return CreatedAtAction(nameof(GetCaseContactById), new { id = caseContact.ContactId }, caseContact);
        }


        [HttpGet("ListingCase/{listingCaseId}")]
        public ActionResult GetCaseContactByListingCaseId(int listingCaseId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            bool caseExist = _dbContext.ListingCases.Any(l => l.Id == listingCaseId && !l.IsDeleted
                && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
            if (!caseExist)
            {
                return NotFound("Listing case not found");
            }
            var caseContacts = _dbContext.CaseContacts.Where(c => c.ListingCaseId == listingCaseId).ToList();
            return Ok(caseContacts);
        }

        [HttpPost]
        public ActionResult AddCaseContact([FromBody] CaseContactCreateDto caseContactCreateDto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var listingCase = _dbContext.ListingCases.FirstOrDefault(l => l.Id == caseContactCreateDto.ListingCaseId && !l.IsDeleted
                && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            var caseContact = new CaseContact
            {
                FirstName = caseContactCreateDto.FirstName,
                LastName = caseContactCreateDto.LastName,
                CompanyName = caseContactCreateDto.CompanyName,
                ProfileUrl = caseContactCreateDto.ProfileUrl ?? "",
                Email = caseContactCreateDto.Email,
                PhoneNumber = caseContactCreateDto.PhoneNumber,
                ListingCaseId = caseContactCreateDto.ListingCaseId
            };

            _dbContext.CaseContacts.Add(caseContact);
            _dbContext.SaveChanges();
            return Created($"GetCaseContactById/{caseContact.ContactId}", caseContact);
        }

        [HttpPatch("ListingCase/{listingCaseId}/selected")]
        public ActionResult UpdateSelectedContacts(int listingCaseId, [FromBody] SelectedContactsUpdateDto selectedContactsDto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            bool caseExist = _dbContext.ListingCases.Any(l => l.Id == listingCaseId && !l.IsDeleted
                && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
            if (!caseExist)
            {
                return NotFound("Listing case not found");
            }

            var caseContacts = _dbContext.CaseContacts.Where(c => c.ListingCaseId == listingCaseId).ToList();
            foreach (var caseContact in caseContacts)
            {
                caseContact.IsSelected = selectedContactsDto.ContactIds.Contains(caseContact.ContactId);
            }

            _dbContext.SaveChanges();
            return NoContent();
        }

        [HttpPut("{id}")]
        public ActionResult UpdateCaseContact(int id, [FromBody] CaseContactCreateDto caseContactUpdateDto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var caseContact = _dbContext.CaseContacts.FirstOrDefault(c => c.ContactId == id
                && !c.ListingCase.IsDeleted
                && (c.ListingCase.UserId == userId || c.ListingCase.Agents.Any(a => a.Id == userId)));
            if (caseContact == null)
            {
                return NotFound("Contact not found");
            }

            caseContact.FirstName = caseContactUpdateDto.FirstName;
            caseContact.LastName = caseContactUpdateDto.LastName;
            caseContact.CompanyName = caseContactUpdateDto.CompanyName;
            caseContact.ProfileUrl = caseContactUpdateDto.ProfileUrl ?? "";
            caseContact.Email = caseContactUpdateDto.Email;
            caseContact.PhoneNumber = caseContactUpdateDto.PhoneNumber;

            _dbContext.SaveChanges();
            return Ok(caseContact);
        }

        [HttpDelete("{id}")]
        public ActionResult DeleteCaseContact(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var caseContact = _dbContext.CaseContacts.FirstOrDefault(c => c.ContactId == id
                && !c.ListingCase.IsDeleted
                && (c.ListingCase.UserId == userId || c.ListingCase.Agents.Any(a => a.Id == userId)));
            if (caseContact == null)
            {
                return NotFound("Contact not found");
            }

            _dbContext.CaseContacts.Remove(caseContact);
            _dbContext.SaveChanges();
            return NoContent();
        }
    }
}
