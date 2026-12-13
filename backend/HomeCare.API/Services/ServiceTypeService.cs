using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.DTOs.ServiceType;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;

namespace HomeCare.API.Services;

public class ServiceTypeService : IServiceTypeService
{
    private readonly IServiceTypeRepository _repo;
    private readonly IImageService _imageService;
    private readonly ICategoryRepository _categoryRepository;

    public ServiceTypeService(
        IServiceTypeRepository repo,
        IImageService imageService,
        ICategoryRepository categoryRepository)
    {
        _repo = repo;
        _imageService = imageService;
        _categoryRepository = categoryRepository;
    }

    public async Task<PagedResult<ServiceTypeResponseDto>> GetAllAsync(string baseUrl, PageRequest pageRequest)
    {
        PagedResult<ServiceTypeResponseDto> paged = await _repo.GetPagedAsync(
            predicate: s => s.IsActive,
            selector: s => MapToResponse(s, baseUrl),
            pageRequest: pageRequest);

        return paged;
    }

    public async Task<ServiceTypeResponseDto?> GetByIdAsync(int id, string baseUrl)
    {
        ServiceType? entity = await _repo.GetByIdAsync(id);
        return entity is null ? null : MapToResponse(entity, baseUrl);
    }

    public async Task<(bool Success, string Message, ServiceTypeResponseDto? Data)> CreateAsync(
        CreateServiceTypeRequest request, string baseUrl)
    {
        string trimmedName = request.Name.Trim();

        bool isUnique = await _repo.IsNameUniqueAsync(trimmedName);
        if (!isUnique)
            return (false, ApiMessages.EntityAlreadyExists("Service Type"), null);
        ServiceType? deleted = await _repo.GetDeletedByNameAsync(trimmedName);
        if (deleted is not null)
        {
            deleted.IsDeleted = false;
            deleted.IsActive = true;
            deleted.UpdatedAt = DateTime.UtcNow;

            if (request.Image is not null)
            {
                if (deleted.ImagePath is not null)
                    _imageService.DeleteImage(deleted.ImagePath);
                try
                {
                    deleted.ImagePath = await _imageService.SaveImageAsync(request.Image, "servicetypes");
                }
                catch (ArgumentException ex)
                {
                    return (false, ex.Message, null);
                }
            }

            _repo.Update(deleted);
            await _repo.SaveChangesAsync();
            return (true, ApiMessages.UpdatedSuccessfully, MapToResponse(deleted, baseUrl));
        }
        string? imagePath = null;
        if (request.Image is not null)
        {
            try
            {
                imagePath = await _imageService.SaveImageAsync(request.Image, "servicetypes");
            }
            catch (ArgumentException ex)
            {
                return (false, ex.Message, null);
            }
        }

        ServiceType entity = new()
        {
            Name = trimmedName,
            ImagePath = imagePath,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        await _repo.AddAsync(entity);
        await _repo.SaveChangesAsync();
        return (true, ApiMessages.CreatedSuccessfully, MapToResponse(entity, baseUrl));
    }

    public async Task<(bool Success, string Message, ServiceTypeResponseDto? Data)> UpdateAsync(
        int id, UpdateServiceTypeRequest request, string baseUrl)
    {
        ServiceType? entity = await _repo.GetByIdAsync(id);
        if (entity is null)
            return (false, ApiMessages.EntityNotFound("Service Type"), null);

        bool isUnique = await _repo.IsNameUniqueAsync(request.Name.Trim(), excludeId: id);
        if (!isUnique)
            return (false, ApiMessages.EntityAlreadyExists("Service Type"), null);

        entity.Name = request.Name.Trim();
        entity.UpdatedAt = DateTime.UtcNow;

        if (request.RemoveImage && entity.ImagePath is not null)
        {
            _imageService.DeleteImage(entity.ImagePath);
            entity.ImagePath = null;
        }
        else if (request.Image is not null)
        {
            if (entity.ImagePath is not null)
                _imageService.DeleteImage(entity.ImagePath);
            try
            {
                entity.ImagePath = await _imageService.SaveImageAsync(request.Image, "servicetypes");
            }
            catch (ArgumentException ex)
            {
                return (false, ex.Message, null);
            }
        }

        _repo.Update(entity);
        await _repo.SaveChangesAsync();
        return (true, ApiMessages.UpdatedSuccessfully, MapToResponse(entity, baseUrl));
    }

    public async Task<(bool Success, string Message)> DeleteAsync(int id)
    {
        ServiceType? entity = await _repo.GetByIdAsync(id);
        if (entity is null)
            return (false, ApiMessages.EntityNotFound("Service Type"));

        await _categoryRepository.SoftDeleteAllByServiceTypeAsync(id);

        entity.IsDeleted = true;
        entity.IsActive = false;
        entity.UpdatedAt = DateTime.UtcNow;

        _repo.Update(entity);
        await _repo.SaveChangesAsync();

        return (true, ApiMessages.EntityDeleted("Service Type"));
    }

    private static ServiceTypeResponseDto MapToResponse(ServiceType entity, string baseUrl) =>
        new()
        {
            Id = entity.Id,
            Name = entity.Name,
            ImageUrl = entity.ImagePath is not null
                ? $"{baseUrl.TrimEnd('/')}/{entity.ImagePath}"
                : null,
            IsActive = entity.IsActive,
            CreatedAt = entity.CreatedAt,
            UpdatedAt = entity.UpdatedAt
        };
}