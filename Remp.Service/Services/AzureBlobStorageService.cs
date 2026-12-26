using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Microsoft.Extensions.Configuration;
using Remp.Service.Interfaces;

namespace Remp.Service.Services
{
    public class AzureBlobStorageService : IFileStorageService
    {
        private const string ContainerName = "media";

        private readonly BlobContainerClient _containerClient;

        public AzureBlobStorageService(IConfiguration configuration)
        {
            var connectionString = configuration.GetConnectionString("AzureStorage");
            _containerClient = new BlobContainerClient(connectionString, ContainerName);
        }

        public async Task<string> SaveAsync(Stream fileStream, string fileName, string contentType, string folder)
        {
            await _containerClient.CreateIfNotExistsAsync(PublicAccessType.Blob);

            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            var blobName = $"{folder}/{Guid.NewGuid()}{extension}";
            var blobClient = _containerClient.GetBlobClient(blobName);

            await blobClient.UploadAsync(fileStream, new BlobHttpHeaders { ContentType = contentType });

            return blobClient.Uri.ToString();
        }

        public async Task<Stream> OpenReadAsync(string fileUrl)
        {
            var blobName = new BlobUriBuilder(new Uri(fileUrl)).BlobName;
            return await _containerClient.GetBlobClient(blobName).OpenReadAsync();
        }

        public async Task DeleteAsync(string fileUrl)
        {
            var blobName = new BlobUriBuilder(new Uri(fileUrl)).BlobName;
            await _containerClient.GetBlobClient(blobName).DeleteIfExistsAsync();
        }
    }
}
