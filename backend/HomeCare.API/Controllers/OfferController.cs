using Microsoft.AspNetCore.Mvc;
using HomeCare.API.Services.Interfaces;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Common.Constants;
using HomeCare.API.Models.Response;
using Microsoft.AspNetCore.Authorization;
using HomeCare.API.Helpers.Constants;

namespace HomeCare.API.Controllers
{
        [Route("api/offers")]
        public class OfferController(IOfferService _offerService) : BaseController
        {

                [HttpPost("search")]
                public async Task<IActionResult> GetAll([FromBody] OfferFilterRequest request)
                {
                        PagedResult<OfferResponseDto>? result = await _offerService.GetPagedAsync(request);
                        return SuccessResponse(result);
                }

                [HttpGet("{id:int}")]
                public async Task<IActionResult> GetById(int id)
                {
                        OfferResponseDto? offer = await _offerService.GetByIdAsync(id);
                        return SuccessResponse(offer);
                }

                [HttpPost]
                [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
                public async Task<IActionResult> Create([FromBody] CreateOfferRequestDto request)
                {
                        OfferResponseDto createdOffer = await _offerService.CreateAsync(request);
                        return CreatedResponse(createdOffer);
                }

                [HttpPut("{id:int}")]
                [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
                public async Task<IActionResult> Update(
                    int id,
                    [FromBody] UpdateOfferRequestDto request)
                {
                        OfferResponseDto updatedOffer = await _offerService.UpdateAsync(id, request);
                        return SuccessResponse(updatedOffer);
                }

                [HttpDelete("{id:int}")]
                [Authorize(Policy = AuthConstants.PolicyTypeAdmin)]
                public async Task<IActionResult> Delete(int id)
                {
                        await _offerService.DeleteAsync(id);
                        return SuccessResponse<object?>(null, ApiMessages.EntityDeleted("Offer"));
                }
        }
}