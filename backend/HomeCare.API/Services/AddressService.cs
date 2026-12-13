
using HomeCare.API.Data;
using HomeCare.API.Models.Entities;
using HomeCare.API.Models.Response;
using HomeCare.API.Models.Request;
using HomeCare.API.Models.Enums;
using Microsoft.EntityFrameworkCore;

public class AddressService : IAddressService
{
    private readonly AppDbContext _context;

    public AddressService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<AddressResponse>> GetCustomerAddressesAsync(int customerId)
    {
        return await _context.Addresses
            .Where(a => a.CustomerId == customerId && a.IsDeleted == false)
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new AddressResponse
            {
                Id          = a.Id,
                AddressLine = a.AddressLine,
                City = a.City,
                State = a.State,
                Country = a.Country,
                ZipCode = a.ZipCode,
                Latitude = a.Latitude,
                Longitude = a.Longitude,
                HouseNumber = a.HouseNumber,
                Landmark = a.Landmark,
                Label = a.Label,
                SaveAs = a.SaveAs
            })
            .ToListAsync();
    }

    public async Task<AddressResponse> AddAddressAsync(int customerId, CreateAddressRequest request)
    {
        int count = await _context.Addresses
            .Where(a => a.CustomerId == customerId && a.IsDeleted == false)
            .CountAsync();

        if (count >= 5)
            throw new BadHttpRequestException("You can add maximum 5 addresses only");

        var address = new Address
        {
            CustomerId  = customerId,
            AddressLine = request.AddressLine,
            City = request.City,
            State = request.State,
            Country = request.Country,
            ZipCode = request.ZipCode,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            HouseNumber = request.HouseNumber ?? string.Empty,
            Landmark = request.Landmark ?? string.Empty,
            Label = request.Label,
            SaveAs      = request.SaveAs,
            CreatedAt = DateTime.UtcNow
        };

        _context.Addresses.Add(address);
        await _context.SaveChangesAsync();
        
        return MapToResponse(address);
    }

    public async Task<AddressResponse> UpdateAddressAsync(int id, int customerId, UpdateAddressRequest request)
    {
        Address? address = await _context.Addresses
            .FirstOrDefaultAsync(a => a.Id == id && a.CustomerId == customerId && a.IsDeleted == false);

        if (address == null)
            throw new KeyNotFoundException("Address not found");

        address.AddressLine = request.AddressLine;
        address.City = request.City;
        address.State = request.State;
        address.Country = request.Country;
        address.ZipCode = request.ZipCode;
        address.Latitude = request.Latitude;
        address.Longitude = request.Longitude;
        address.HouseNumber = request.HouseNumber ?? string.Empty;
        address.Landmark = request.Landmark ?? string.Empty;
        address.Label = request.Label;
        address.SaveAs = request.SaveAs;
        address.UpdatedAt = DateTime.UtcNow;

        _context.Addresses.Update(address);
        await _context.SaveChangesAsync();

        return MapToResponse(address);
    }

    public async Task DeleteAddressAsync(int id, int customerId)
    {
        var address = await _context.Addresses
            .FirstOrDefaultAsync(a => a.Id == id && a.CustomerId == customerId && a.IsDeleted == false);

        if (address == null)
            throw new KeyNotFoundException("Address not found");

        address.IsDeleted = true;
        address.UpdatedAt = DateTime.UtcNow;

        _context.Addresses.Update(address);
        await _context.SaveChangesAsync();
    }

    private static AddressResponse MapToResponse(Address a) => new AddressResponse
    {
        Id = a.Id,
        AddressLine = a.AddressLine,
        City = a.City,
        State = a.State,
        Country = a.Country,
        ZipCode = a.ZipCode,
        Latitude = a.Latitude,
        Longitude = a.Longitude,
        HouseNumber = a.HouseNumber,
        Landmark = a.Landmark,
        Label = a.Label,
        SaveAs = a.SaveAs
    };
}
