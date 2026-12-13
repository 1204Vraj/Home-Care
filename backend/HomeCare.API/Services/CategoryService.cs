using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;
    private readonly ISubCategoryRepository _subCategoryRepository;

    public CategoryService(ICategoryRepository categoryRepository, ISubCategoryRepository subCategoryRepository)
    {
        _categoryRepository = categoryRepository;
        _subCategoryRepository = subCategoryRepository;
    }

    public async Task<PagedResult<Category>> GetCategories(int serviceTypeId, PageRequest pageRequest)
    {
        return await _categoryRepository.GetPagedAsync(
            predicate: c => c.ServiceTypeId == serviceTypeId,
            selector: c => c,
            pageRequest: pageRequest);
    }

    public async Task AddCategory(CreateCategoryRequestDto dto)
    {
        bool exists = await _categoryRepository.ExistsAsync(dto.Name, dto.ServiceTypeId);
        if (exists)
            throw new BadRequestException(ApiMessages.EntityAlreadyExists(ApiMessages.Category));

        Category? deleted = await _categoryRepository.GetDeletedAsync(dto.Name, dto.ServiceTypeId);
        if (deleted is not null)
        {
            deleted.IsDeleted = false;
            deleted.UpdatedAt = DateTime.UtcNow;
            _categoryRepository.Update(deleted);
            await _categoryRepository.SaveChangesAsync();
            return;
        }

        Category category = new()
        {
            Name = dto.Name,
            ServiceTypeId = dto.ServiceTypeId
        };

        await _categoryRepository.AddAsync(category);
        await _categoryRepository.SaveChangesAsync();
    }

    public async Task DeleteCategory(int id)
    {
        Category? category = await _categoryRepository.GetByIdAsync(id);
        if (category is null)
            throw new NotFoundException(ApiMessages.EntityNotFound(ApiMessages.Category));

        await _subCategoryRepository.SoftDeleteAllByCategoryAsync(id);

        category.IsDeleted = true;
        category.UpdatedAt = DateTime.UtcNow;

        _categoryRepository.Update(category);
        await _categoryRepository.SaveChangesAsync();
    }
}