using HomeCare.API.Models.DTOs.ResponseDTO;
using HomeCare.API.Models.DTOs.RequestDTO;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Response;

namespace HomeCare.API.Services.Interfaces
{
    public interface IAdminCustomerService
    {
        Task<PagedResult<CustomerListDto>> GetCustomers(GetCustomersRequest request);
        Task AddCustomer(AddCustomerRequest request);
        Task BlockCustomer(int customerId, bool isActive);
        Task DeleteCustomer(int customerId);
        Task<AdminCustomerDetailResponseDto> GetCustomerDetailAsync(int customerId);
        Task<PagedResult<AdminBookingGridItemResponseDto>> GetCustomerBookingsAsync(int customerId, AdminBookingFilterRequestDto filter);
        Task<List<string>> GetCustomerServiceTypesAsync(int customerId);
        Task<PagedResult<AvailableExpertResponseDto>> GetAvailableExpertsAsync(int serviceId, int pageNumber, int pageSize);
        Task CompleteBookingAsync(int bookingId);
        Task CancelBookingAsync(int bookingId, string reason);
        Task DeleteBookingAsync(int bookingId);
        Task AssignOrChangeExpertAsync(int bookingId, int expertId);
    }
}
