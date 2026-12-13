using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Services.Interfaces
{
    public interface IOfferService
    {
        Task<OfferResponseDto> CreateAsync(CreateOfferRequestDto request);

        Task<OfferResponseDto> UpdateAsync(int id, UpdateOfferRequestDto request);

        Task DeleteAsync(int id);

        Task<OfferResponseDto?> GetByIdAsync(int id);

        Task<PagedResult<OfferResponseDto>> GetPagedAsync(OfferFilterRequest request);
    }
}