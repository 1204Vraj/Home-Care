using System.Linq.Expressions;
using HomeCare.API.Common.Constants;
using HomeCare.API.Data.Repositories.Interfaces;
using HomeCare.API.Exceptions;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;
using HomeCare.API.Services.Interfaces;

namespace HomeCare.API.Services
{
    public class OfferService(IGenericRepository<Offer> repository, IUnitOfWork unitOfWork) : IOfferService
    {
        private readonly IGenericRepository<Offer> _repository = repository;
        private readonly IUnitOfWork _unitOfWork = unitOfWork;

        public async Task<OfferResponseDto> CreateAsync(CreateOfferRequestDto request)
        {
            string code = request.Code.ToUpper();

            Offer? existingOffer = await _repository.FirstOrDefaultAsync(x => x.Code == code);

            if (existingOffer != null)
            {
                if (!existingOffer.IsDeleted)
                    throw new BadRequestException(ApiMessages.EntityAlreadyExists(SystemConstants.Coupon));

                // Restore soft deleted offer and update fields
                existingOffer.IsDeleted = false;
                existingOffer.Code = code;
                existingOffer.CodeDescription = request.CodeDescription;
                existingOffer.DiscountPercent = request.DiscountPercent;
                existingOffer.IsActive = true;

                _repository.Update(existingOffer);
                await _unitOfWork.SaveAsync();

                return MapToResponse(existingOffer);
            }

            Offer offer = new Offer
            {
                Code = code,
                CodeDescription = request.CodeDescription,
                DiscountPercent = request.DiscountPercent
            };

            await _repository.AddAsync(offer);
            await _unitOfWork.SaveAsync();

            return MapToResponse(offer);
        }

        public async Task<OfferResponseDto> UpdateAsync(int id, UpdateOfferRequestDto request)
        {
            if (id <= 0)
                throw new BadRequestException(ApiMessages.EntityIdInvalid(SystemConstants.Offer));

            string code = request.Code.ToUpper();

            Offer? offer = await _repository.GetByIdAsync(id)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound(SystemConstants.Offer));

            if (offer.Code != code)
            {
                var existingOffer = await _repository.FirstOrDefaultAsync(x => x.Code == code);

                if (existingOffer != null)
                {
                    if (!existingOffer.IsDeleted)
                        throw new BadRequestException(ApiMessages.EntityAlreadyExists(SystemConstants.Coupon));

                    // Restore deleted offer and update all values
                    existingOffer.IsDeleted = false;
                    existingOffer.Code = code;
                    existingOffer.CodeDescription = request.CodeDescription;
                    existingOffer.DiscountPercent = request.DiscountPercent;
                    existingOffer.IsActive = request.IsActive;

                    // Soft delete current offer
                    offer.IsDeleted = true;

                    _repository.Update(existingOffer);
                    _repository.Update(offer);

                    await _unitOfWork.SaveAsync();

                    return MapToResponse(existingOffer);
                }
            }

            // Normal update
            offer.Code = code;
            offer.CodeDescription = request.CodeDescription;
            offer.DiscountPercent = request.DiscountPercent;
            offer.IsActive = request.IsActive;

            _repository.Update(offer);
            await _unitOfWork.SaveAsync();

            return MapToResponse(offer);
        }

        public async Task DeleteAsync(int id)
        {
            if (id <= 0)
                throw new BadRequestException(ApiMessages.EntityIdInvalid(SystemConstants.Offer));

            Offer? offer = await _repository.GetByIdAsync(id)
                ?? throw new NotFoundException(ApiMessages.EntityNotFound(SystemConstants.Offer));

            offer.IsDeleted = true;
            offer.IsActive = false;
            offer.AppliedCount = 0;

            _repository.Update(offer);
            await _unitOfWork.SaveAsync();
        }

        public async Task<OfferResponseDto?> GetByIdAsync(int id)
        {
            if (id <= 0)
                throw new BadRequestException(ApiMessages.EntityIdInvalid(SystemConstants.Offer));

            Offer offer = await _repository.GetByIdAsync(id) ?? throw new NotFoundException(ApiMessages.EntityNotFound(SystemConstants.Offer));
            return MapToResponse(offer);
        }

        public async Task<PagedResult<OfferResponseDto>> GetPagedAsync(OfferFilterRequest request)
        {
            Expression<Func<Offer, bool>> predicate = o =>
                (!request.DiscountPercent.HasValue ||
                    o.DiscountPercent == request.DiscountPercent) &&

                (!request.MinAppliedCount.HasValue ||
                    o.AppliedCount >= request.MinAppliedCount) &&

                (!request.MaxAppliedCount.HasValue ||
                    o.AppliedCount <= request.MaxAppliedCount) &&

                (!request.IsActive.HasValue ||
                    o.IsActive == request.IsActive);

            return await _repository.GetPagedAsync(
                predicate,
                o => new OfferResponseDto
                {
                    Id = o.Id,
                    Code = o.Code,
                    CodeDescription = o.CodeDescription,
                    DiscountPercent = o.DiscountPercent,
                    AppliedCount = o.AppliedCount,
                    IsActive = o.IsActive
                },
                request);
        }

        private static OfferResponseDto MapToResponse(Offer o)
        {
            return new OfferResponseDto
            {
                Id = o.Id,
                Code = o.Code,
                CodeDescription = o.CodeDescription,
                DiscountPercent = o.DiscountPercent,
                AppliedCount = o.AppliedCount,
                IsActive = o.IsActive
            };
        }
    }
}