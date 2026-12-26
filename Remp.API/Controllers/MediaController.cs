using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Remp.DataAccess.Data;
using Remp.Models.Entities;
using Remp.Models.Enums;
using Remp.Service.DTOs;
using Remp.Service.Interfaces;
using Remp.Service.Services;
using System.IO.Compression;
using System.Security.Claims;

namespace Remp.API.Controllers
{
    [Route("api")]
    [ApiController]
    public class MediaController : ControllerBase
    {
        private const long MaxImageSize = 20 * 1024 * 1024;
        private const long MaxVideoSize = 500 * 1024 * 1024;
        private const long MaxVrTourSize = 100 * 1024 * 1024;

        private static readonly string[] ImageExtensions = { ".jpg", ".jpeg", ".png" };
        private static readonly string[] VideoExtensions = { ".mp4", ".mov" };

        private readonly RempDbContext _dbContext;
        private readonly IFileStorageService _fileStorage;

        public MediaController(RempDbContext dbContext, IFileStorageService fileStorage)
        {
            _dbContext = dbContext;
            _fileStorage = fileStorage;
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("ListingCase/{listingCaseId}/media")]
        [RequestSizeLimit(MaxVideoSize + 10 * 1024 * 1024)]
        [RequestFormLimits(MultipartBodyLengthLimit = MaxVideoSize + 10 * 1024 * 1024)]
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

            if (mediaType != MediaType.Photo && files.Count > 1)
            {
                return BadRequest("Only one file can be uploaded at a time for this media type.");
            }

            foreach (var file in files)
            {
                var error = ValidateFile(file, mediaType);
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

        [Authorize(Roles = "Admin")]
        [HttpPost("ListingCase/{listingCaseId}/vr-tour")]
        public ActionResult<MediaAssetDto> AddVrTour(int listingCaseId, VrTourCreateDto vrTour)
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

            var isValidUrl = Uri.TryCreate(vrTour.Url, UriKind.Absolute, out var uri)
                && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
            if (!isValidUrl)
            {
                return BadRequest("Please enter a valid VR tour link starting with http:// or https://.");
            }

            var mediaAsset = new MediaAsset
            {
                MediaType = MediaType.VRTour,
                MediaUrl = vrTour.Url,
                UploadedAt = DateTime.Now,
                ListingCaseId = listingCaseId,
                UserId = userId
            };

            _dbContext.MediaAssets.Add(mediaAsset);
            _dbContext.SaveChanges();

            return Ok(new MediaAssetDto
            {
                Id = mediaAsset.Id,
                MediaType = mediaAsset.MediaType,
                MediaUrl = mediaAsset.MediaUrl,
                UploadedAt = mediaAsset.UploadedAt,
                IsSelect = mediaAsset.IsSelect,
                IsHero = mediaAsset.IsHero
            });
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
                .FirstOrDefault(l => l.Id == listingCaseId && !l.IsDeleted
                    && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            if (listingCase.UserId != userId && listingCase.ListcaseStatus == ListcaseStatus.Scheduled)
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

        [Authorize(Roles = "Admin,Agent")]
        [HttpGet("ListingCase/{listingCaseId}/download")]
        public async Task<ActionResult> DownloadMedia(int listingCaseId, [FromQuery] List<string> types)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var listingCase = _dbContext.ListingCases
                .FirstOrDefault(l => l.Id == listingCaseId && !l.IsDeleted
                    && (l.UserId == userId || l.Agents.Any(a => a.Id == userId)));
            if (listingCase == null)
            {
                return NotFound("Listing case not found");
            }

            if (listingCase.UserId != userId && listingCase.ListcaseStatus == ListcaseStatus.Scheduled)
            {
                return NotFound("No files to download.");
            }

            var mediaTypes = new List<MediaType>();
            if (types.Contains("print") || types.Contains("web"))
            {
                mediaTypes.Add(MediaType.Photo);
            }
            if (types.Contains("floor-plans"))
            {
                mediaTypes.Add(MediaType.FloorPlan);
            }
            if (types.Contains("videos"))
            {
                mediaTypes.Add(MediaType.Videography);
            }

            var mediaAssets = _dbContext.MediaAssets
                .Where(m => m.ListingCaseId == listingCaseId && !m.IsDeleted && mediaTypes.Contains(m.MediaType))
                .OrderBy(m => m.UploadedAt)
                .ToList();
            if (mediaAssets.Count == 0)
            {
                return NotFound("No files to download.");
            }

            var zipStream = new FileStream(
                Path.GetTempFileName(), FileMode.Open, FileAccess.ReadWrite, FileShare.None, 81920, FileOptions.DeleteOnClose);
            try
            {
                using (var zip = new ZipArchive(zipStream, ZipArchiveMode.Create, leaveOpen: true))
                {
                    for (var i = 0; i < mediaAssets.Count; i++)
                    {
                        var media = mediaAssets[i];
                        var number = mediaAssets.Take(i + 1).Count(m => m.MediaType == media.MediaType);

                        if (media.MediaType == MediaType.Photo && types.Contains("web"))
                        {
                            using var photoStream = await _fileStorage.OpenReadAsync(media.MediaUrl);
                            var webPhoto = ImageResizer.ResizeForWeb(photoStream);
                            var webEntry = zip.CreateEntry($"Photo-Web/Photo-{number}.jpg", CompressionLevel.NoCompression);
                            using var webEntryStream = webEntry.Open();
                            await webEntryStream.WriteAsync(webPhoto);
                        }

                        if (media.MediaType == MediaType.Photo && !types.Contains("print"))
                        {
                            continue;
                        }

                        var folder = media.MediaType == MediaType.Photo ? "Photo-Print" : media.MediaType.ToString();
                        var extension = Path.GetExtension(media.MediaUrl);
                        var entry = zip.CreateEntry(
                            $"{folder}/{media.MediaType}-{number}{extension}", CompressionLevel.NoCompression);

                        using var fileStream = await _fileStorage.OpenReadAsync(media.MediaUrl);
                        using var entryStream = entry.Open();
                        await fileStream.CopyToAsync(entryStream);
                    }
                }
            }
            catch
            {
                zipStream.Dispose();
                throw;
            }

            zipStream.Position = 0;
            return File(zipStream, "application/zip", $"property-{listingCaseId}.zip");
        }

        [Authorize(Roles = "Admin,Agent")]
        [HttpGet("media/{mediaId}/download")]
        public async Task<ActionResult> DownloadSingleMedia(int mediaId, [FromQuery] string quality)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var media = _dbContext.MediaAssets
                .FirstOrDefault(m => m.Id == mediaId && !m.IsDeleted
                    && m.MediaType != MediaType.VRTour
                    && !m.ListingCase.IsDeleted
                    && (m.ListingCase.UserId == userId
                        || (m.ListingCase.ListcaseStatus != ListcaseStatus.Scheduled
                            && m.ListingCase.Agents.Any(a => a.Id == userId))));
            if (media == null)
            {
                return NotFound("Media not found");
            }

            var fileStream = await _fileStorage.OpenReadAsync(media.MediaUrl);

            if (quality == "web" && media.MediaType != MediaType.Videography)
            {
                using (fileStream)
                {
                    return File(ImageResizer.ResizeForWeb(fileStream), "image/jpeg");
                }
            }

            return File(fileStream, "application/octet-stream");
        }

        [Authorize(Roles = "Admin,Agent")]
        [HttpPatch("media/{mediaId}/hero")]
        public ActionResult SetHero(int mediaId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized();
            }

            var mediaAsset = _dbContext.MediaAssets
                .FirstOrDefault(m => m.Id == mediaId && !m.IsDeleted
                    && m.MediaType != MediaType.VRTour
                    && !m.ListingCase.IsDeleted
                    && (m.ListingCase.UserId == userId || m.ListingCase.Agents.Any(a => a.Id == userId)));
            if (mediaAsset == null)
            {
                return NotFound("Media not found");
            }

            var oldHeroes = _dbContext.MediaAssets
                .Where(m => m.ListingCaseId == mediaAsset.ListingCaseId && m.IsHero)
                .ToList();
            foreach (var oldHero in oldHeroes)
            {
                oldHero.IsHero = false;
            }

            mediaAsset.IsHero = true;
            _dbContext.SaveChanges();

            return NoContent();
        }

        [Authorize(Roles = "Admin,Agent")]
        [HttpPatch("ListingCase/{listingCaseId}/selected-photos")]
        public ActionResult UpdateSelectedPhotos(int listingCaseId, [FromBody] SelectedPhotosUpdateDto selectedPhotosDto)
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

            var photos = _dbContext.MediaAssets
                .Where(m => m.ListingCaseId == listingCaseId && !m.IsDeleted && m.MediaType == MediaType.Photo)
                .ToList();
            foreach (var photo in photos)
            {
                photo.IsSelect = selectedPhotosDto.MediaIds.Contains(photo.Id);
            }

            _dbContext.SaveChanges();

            return NoContent();
        }

        private static string? ValidateFile(IFormFile file, MediaType mediaType)
        {
            if (file.Length == 0)
            {
                return $"{file.FileName} is empty.";
            }

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

            if (mediaType == MediaType.VRTour)
            {
                if (extension != ".glb")
                {
                    return $"{file.FileName} must be a GLB file.";
                }

                if (file.Length > MaxVrTourSize)
                {
                    return $"{file.FileName} is too large. The limit is 100 MB.";
                }

                return null;
            }

            if (mediaType == MediaType.Videography)
            {
                if (!VideoExtensions.Contains(extension))
                {
                    return $"{file.FileName} must be an MP4 or MOV video.";
                }

                if (file.Length > MaxVideoSize)
                {
                    return $"{file.FileName} is too large. The limit is 500 MB.";
                }

                return null;
            }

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
