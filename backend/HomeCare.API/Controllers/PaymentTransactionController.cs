using HomeCare.API.Common.Constants;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Services.Interfaces;
using HomeCare.API.Models.Response;
using HomeCare.API.Models.Request;
using Microsoft.AspNetCore.Mvc;
using HomeCare.API.Models.DTOs.RequestDTO;

namespace HomeCare.API.Controllers
{
    [ApiController]
    [Route("api/admin/payments")]
    public class PaymentTransactionController : BaseController
    {
        private readonly IPaymentTransactionService _paymentService;

        public PaymentTransactionController(IPaymentTransactionService paymentService)
        {
            _paymentService = paymentService;
        }

        [HttpGet]
        public async Task<IActionResult> GetPayments([FromQuery] PaymentsFilterDto queryParams)
        {
            ApiResponse<PagedResult<PaymentTransactionDto>> result = await _paymentService.GetPaymentsAsync(queryParams);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetPaymentDetails(int id)
        {
            ApiResponse<PaymentDetailsPageDto> result = await _paymentService.GetPaymentDetails(id);
            if (!result.Success)
                return NotFound(result);
            return SuccessResponse(result.Data, ApiMessages.PaymentFetched);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePayment(int id)
        {
            bool success = await _paymentService.DeletePayment(id);
            if (!success)
                return NotFoundResponse(ApiMessages.PaymentNotFound);
            return SuccessResponse(ApiMessages.PaymentDeleted);
        }
    }
}