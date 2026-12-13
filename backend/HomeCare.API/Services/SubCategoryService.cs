using HomeCare.API.Common.Constants;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

public class SubCategoryService : ISubCategoryService
{
    private readonly ISubCategoryRepository _subCategoryRepo;

    public SubCategoryService(ISubCategoryRepository subCategoryRepo)
    {
        _subCategoryRepo = subCategoryRepo;
    }

    public async Task<PagedResult<SubCategory>> GetSubCategories(int categoryId, PageRequest pageRequest)
    {
        return await _subCategoryRepo.GetPagedAsync(
            predicate: sc => sc.CategoryId == categoryId,
            selector: sc => sc,
            pageRequest: pageRequest);
    }

    public async Task AddSubCategory(CreateSubCategoryRequestDto dto)
    {
        if (await _subCategoryRepo.ExistsAsync(dto.Name, dto.CategoryId))
            throw new BadRequestException(ApiMessages.EntityAlreadyExists(ApiMessages.SubCategory));

        SubCategory? deleted = await _subCategoryRepo.GetDeletedAsync(dto.Name, dto.CategoryId);
        if (deleted is not null)
        {
            deleted.IsDeleted = false;
            deleted.UpdatedAt = DateTime.UtcNow;
            _subCategoryRepo.Update(deleted);
            await _subCategoryRepo.SaveChangesAsync();
            return;
        }

        SubCategory subCategory = new()
        {
            Name = dto.Name,
            CategoryId = dto.CategoryId
        };

        await _subCategoryRepo.AddAsync(subCategory);
        await _subCategoryRepo.SaveChangesAsync();
    }

    public async Task DeleteSubCategory(int id)
    {
        SubCategory? subCategory = await _subCategoryRepo.GetByIdAsync(id);
        if (subCategory is null)
            throw new NotFoundException(ApiMessages.EntityNotFound(ApiMessages.SubCategory));

        subCategory.IsDeleted = true;
        subCategory.UpdatedAt = DateTime.UtcNow;

        await _subCategoryRepo.SoftDeleteAllBySubCategoryAsync(id);

        _subCategoryRepo.Update(subCategory);
        await _subCategoryRepo.SaveChangesAsync();
    }
}