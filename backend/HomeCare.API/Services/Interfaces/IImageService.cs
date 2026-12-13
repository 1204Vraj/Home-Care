namespace HomeCare.API.Services;
public interface IImageService
{
    /// <summary>
    /// Validates and saves image to wwwroot/uploads/servicetypes.
    /// Returns relative path like "uploads/servicetypes/guid.jpg".
    /// Throws ArgumentException if validation fails.
    /// </summary>
    Task<string> SaveImageAsync(IFormFile file, string folder);

    /// <summary>Deletes file at the given relative path if it exists.</summary>
    void DeleteImage(string? relativePath);
}