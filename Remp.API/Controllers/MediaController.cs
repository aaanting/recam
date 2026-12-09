using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Remp.DataAccess.Data;
using Remp.Models.Entities;
using Remp.Models.Enums;
using Remp.Service.DTOs;
using Remp.Service.Interfaces;
using System.Security.Claims;

namespace Remp.API.Controllers
{
    [Route("api")]
    [ApiController]
    public class MediaController : ControllerBase
    {
        private const long MaxImageSize = 20 * 1024 * 1024;

        private static readonly string[] ImageExtensions = { ".jpg", ".jpeg", ".png" };

        private readonly RempDbContext _dbContext;
        private readonly IFileStorageService _fileStorage;

        public MediaController(RempDbContext dbContext, IFileStorageService fileStorage)
        {
            _dbContext = dbContext;
            _fileStorage = fileStorage;
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("ListingCase/{listingCaseId}/media")]
        public async Task<ActionResult> UploadMedia(
            int listingCaseId,
            [FromForm] List<IFormFile> files,
            [FromForm] MediaType mediaType)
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

            if (files == null || files.Count == 0)
            {
                return BadRequest("Please choose at least one file.");
            }

            foreach (var file in files)
            {
                var error = ValidateFile(file);
                if (error != null)
                {
                    return BadRequest(error);
                }
            }

            var folder = $"listing-cases/{listingCaseId}/{mediaType}";
            var mediaAssets = new List<MediaAsset>();

            foreach (var file in files)
            {
                string mediaUrl;
                using (var stream = file.OpenReadStream())
                {
                    mediaUrl = await _fileStorage.SaveAsync(stream, file.FileName, file.ContentType, folder);
                }

                mediaAssets.Add(new MediaAsset
                {
                    MediaType = mediaType,
                    MediaUrl = mediaUrl,
                    UploadedAt = DateTime.Now,
                    ListingCaseId = listingCaseId,
                    UserId = userId
                });
            }

            _dbContext.MediaAssets.AddRange(mediaAssets);
            _dbContext.SaveChanges();

            var result = mediaAssets.Select(m => new MediaAssetDto
            {
                Id = m.Id,
                MediaType = m.MediaType,
                MediaUrl = m.MediaUrl,
                UploadedAt = m.UploadedAt,
                IsSelect = m.IsSelect,
                IsHero = m.IsHero
            });

            return Ok(result);
        }

        [Authorize(Roles = "Admin,Agent")]
        [HttpGet("ListingCase/{listingCaseId}/media")]
        public ActionResult<IEnumerable<MediaAssetDto>> GetMedia(int listingCaseId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var listingCase = _dbContext.ListingCases
                .Include(l => l.Agents)
                .FirstOrDefault(l => l.Id == listingCaseId && !l.IsDeleted);
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            var isOwner = listingCase.UserId == userId;
            var isAssignedAgent = listingCase.Agents.Any(a => a.Id == userId);
            if (!isOwner && !isAssignedAgent)
            {
                return NotFound("Listing case not found");
            }

            if (!isOwner && listingCase.ListcaseStatus == ListcaseStatus.Scheduled)
            {
                return Ok(new List<MediaAssetDto>());
            }

            var result = _dbContext.MediaAssets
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

            return Ok(result);
        }

        private static string? ValidateFile(IFormFile file)
        {
            if (file.Length == 0)
            {
                return $"{file.FileName} is empty.";
            }

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!ImageExtensions.Contains(extension))
            {
                return $"{file.FileName} must be a JPG or PNG image.";
            }

            if (file.Length > MaxImageSize)
            {
                return $"{file.FileName} is too large. The limit is 20 MB.";
            }

            return null;
        }
    }
}
