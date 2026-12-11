namespace Remp.Service.Interfaces;

public interface IFileStorageService
{
    Task<string> SaveAsync(Stream fileStream, string fileName, string contentType, string folder);
    Task DeleteAsync(string fileUrl);
}
