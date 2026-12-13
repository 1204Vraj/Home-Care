using HomeCare.API.Models.Response;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.DTOs;
using HomeCare.API.Models.DTOs.RequestDTO;

namespace HomeCare.API.Services.Interfaces
{
    public interface IPaymentTransactionService
    {
        Task<ApiResponse<PagedResult<PaymentTransactionDto>>> GetPaymentsAsync(PaymentsFilterDto queryParams);

        Task<ApiResponse<PaymentDetailsPageDto>> GetPaymentDetails(int id);
        Task<bool> DeletePayment(int id);
    }
}