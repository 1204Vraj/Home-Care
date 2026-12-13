using HomeCare.API.Common.Constants;
using HomeCare.API.Exceptions;

namespace HomeCare.API.Services;

public class ImageService : IImageService
{
    private static readonly string[] AllowedExtensions = [".jpg", ".jpeg", ".png", ".svg"];
    private static readonly string[] AllowedMimeTypes = ["image/jpeg", "image/png", "image/svg+xml"];
    private const long MaxFileSizeBytes = 2 * 1024 * 1024; // 2 MB

    private readonly IWebHostEnvironment _env;
    private readonly ILogger<ImageService> _logger;

    public ImageService(IWebHostEnvironment env, ILogger<ImageService> logger)
    {
        _env = env;
        _logger = logger;
    }

    public async Task<string> SaveImageAsync(IFormFile file, string folder)
    {
        // Validate
        if (file.Length == 0)
            throw new BadRequestException(ApiMessages.EmptyFile);

        if (file.Length > MaxFileSizeBytes)
            throw new BadRequestException(ApiMessages.ImageSizeExceed);

        string ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
            throw new BadRequestException(ApiMessages.InvalidImageFormat);

        if (!AllowedMimeTypes.Contains(file.ContentType.ToLowerInvariant()))
            throw new BadRequestException(ApiMessages.InvalidImageContent);

        // Save
        string uploadsFolder = Path.Combine(_env.WebRootPath, "uploads", folder);
        Directory.CreateDirectory(uploadsFolder);

        string uniqueFileName = $"{Guid.NewGuid()}{ext}";
        string filePath = Path.Combine(uploadsFolder, uniqueFileName);

        await using var stream = new FileStream(filePath, FileMode.Create);
        await file.CopyToAsync(stream);

        return Path.Combine("uploads", folder, uniqueFileName)
                   .Replace("\\", "/");
    }

    public void DeleteImage(string? relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath)) return;
        try
        {
            string  uploadsRoot = Path.Combine(_env.WebRootPath, "uploads", "servicetypes");

            string  fullPath = Path.GetFullPath(
                Path.Combine(_env.WebRootPath, relativePath.TrimStart('/'))
            );

            // Ensure the path is inside the allowed directory
            if (!fullPath.StartsWith(Path.GetFullPath(uploadsRoot), StringComparison.OrdinalIgnoreCase))
            {
                _logger.LogWarning("Attempt to delete file outside allowed directory: {Path}", relativePath);
                return;
            }

            if (File.Exists(fullPath))
                File.Delete(fullPath);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Could not delete image at path: {Path}", relativePath);
        }
    }
}