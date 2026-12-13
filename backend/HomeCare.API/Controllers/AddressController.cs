using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using HomeCare.API.Controllers;
using HomeCare.API.Helpers.Constants;

[ApiController]
[Route("api/address")]
[Authorize(Policy = AuthConstants.PolicyTypeCustomer)]
public class AddressController : BaseController
{
    private readonly IAddressService _service;

    public AddressController(IAddressService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetCustomerAddresses()
    {
        int customerId = GetCustomerId();
        List<AddressResponse> result = await _service.GetCustomerAddressesAsync(customerId);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> AddAddress([FromBody] CreateAddressRequest request)
    {
        int customerId = GetCustomerId();
        AddressResponse result = await _service.AddAddressAsync(customerId, request);
        return Ok(result);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateAddress(int id, [FromBody] UpdateAddressRequest request)
    {
        int customerId = GetCustomerId();
        AddressResponse result = await _service.UpdateAddressAsync(id, customerId, request);
        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteAddress(int id)
    {
        int customerId = GetCustomerId();
        await _service.DeleteAddressAsync(id, customerId);
        return Ok();
    }
}