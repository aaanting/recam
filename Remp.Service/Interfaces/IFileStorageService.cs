namespace Remp.Service.Interfaces;

public interface IFileStorageService
{
    Task<string> SaveAsync(Stream fileStream, string fileName, string contentType, string folder);
    Task<Stream> OpenReadAsync(string fileUrl);
    Task DeleteAsync(string fileUrl);
}
