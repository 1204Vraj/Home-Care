using HomeCare.API.Models.DTOs;

namespace HomeCare.API.Services.Interfaces
{
    public interface IInvoiceService
    {
        byte[] GenerateReceiptPdf(MyBookingsReceiptResponseDto receipt);
    }
}