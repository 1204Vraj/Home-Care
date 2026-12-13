using HomeCare.API.Models.Response;
using HomeCare.API.Models.Request;

public interface IAddressService
{
    Task<List<AddressResponse>> GetCustomerAddressesAsync(int customerId);
    Task<AddressResponse> AddAddressAsync(int customerId, CreateAddressRequest request);
    Task<AddressResponse> UpdateAddressAsync(int id, int customerId, UpdateAddressRequest request);
    Task DeleteAddressAsync(int id, int customerId);
}