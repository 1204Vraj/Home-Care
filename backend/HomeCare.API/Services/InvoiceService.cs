using HomeCare.API.Models.DTOs;
using HomeCare.API.Services.Interfaces;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace HomeCare.API.Services
{
    public class InvoiceService : IInvoiceService
    {
        public byte[] GenerateReceiptPdf(MyBookingsReceiptResponseDto receipt)
        {
            QuestPDF.Settings.License = LicenseType.Community;

            IDocument document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(40);
                    page.DefaultTextStyle(t => t.FontSize(10).FontColor("#1F2937"));

                    page.Content().Column(col =>
                    {
                        // ── Brand header 
                        col.Item().Row(row =>
                        {
                            row.RelativeItem().Column(left =>
                            {
                                left.Item().Text("HomeCare")
                                    .FontSize(26).Bold().FontColor("#4F46E5");
                                left.Item().Text("Professional Home Services")
                                    .FontSize(10).FontColor("#9CA3AF");
                            });

                            row.ConstantItem(150).Column(right =>
                            {
                                right.Item().AlignRight()
                                    .Text("INVOICE")
                                    .FontSize(22).Bold().FontColor("#111827");
                                right.Item().AlignRight()
                                    .Text($"#{receipt.BookingId:D6}")
                                    .FontSize(10).FontColor("#6B7280");
                                right.Item().AlignRight()
                                    .Text($"Issued: {receipt.CreatedAt:dd MMM yyyy}")
                                    .FontSize(9).FontColor("#9CA3AF");
                            });
                        });

                        col.Item().PaddingVertical(14).LineHorizontal(1.5f).LineColor("#E5E7EB");

                        // ── Service details 
                        col.Item().Text("Service Details")
                            .FontSize(12).Bold().FontColor("#4F46E5");

                        col.Item().PaddingTop(8).Table(t =>
                        {
                            t.ColumnsDefinition(c =>
                            {
                                c.RelativeColumn(2);
                                c.RelativeColumn(3);
                            });

                            DetailRow(t, "Service", receipt.ServiceName);
                            DetailRow(t, "Duration", $"{receipt.ServiceDuration} min");
                            DetailRow(t, "Date", receipt.SlotDate.ToString("dd MMMM yyyy"));
                            DetailRow(t, "Time", FormatTime(receipt.SlotTime));
                            DetailRow(t, "Address", receipt.Address);
                            DetailRow(t, "Status", receipt.BookingStatus);
                        });

                        // ── Partner (optional) 
                        if (!string.IsNullOrWhiteSpace(receipt.ServicePartnerName))
                        {
                            col.Item().PaddingTop(18).Text("Service Partner")
                                .FontSize(12).Bold().FontColor("#4F46E5");

                            col.Item().PaddingTop(8).Table(t =>
                            {
                                t.ColumnsDefinition(c =>
                                {
                                    c.RelativeColumn(2);
                                    c.RelativeColumn(3);
                                });

                                DetailRow(t, "Name", receipt.ServicePartnerName!);

                                if (!string.IsNullOrWhiteSpace(receipt.ServicePartnerRole))
                                    DetailRow(t, "Role", receipt.ServicePartnerRole!);

                                if (!string.IsNullOrWhiteSpace(receipt.ServicePartnerMobileNumber))
                                    DetailRow(t, "Mobile", receipt.ServicePartnerMobileNumber!);
                            });
                        }

                        // ── Price breakdown 
                        col.Item().PaddingTop(18).Text("Price Breakdown")
                            .FontSize(12).Bold().FontColor("#4F46E5");

                        col.Item().PaddingTop(8).Table(t =>
                        {
                            t.ColumnsDefinition(c =>
                            {
                                c.RelativeColumn(3);
                                c.ConstantColumn(100);
                            });

                            PriceRow(t, "Service Price", $"${receipt.ServicePrice:F2}");

                            if (receipt.DiscountAmount > 0)
                            {
                                string discountLabel = string.IsNullOrWhiteSpace(receipt.AppliedCouponCode)
                                    ? "Discount"
                                    : $"Discount ({receipt.AppliedCouponCode})";

                                if (receipt.DiscountPercent > 0)
                                    discountLabel += $"  {receipt.DiscountPercent}%";

                                PriceRow(t, discountLabel,
                                    $"-${receipt.DiscountAmount:F2}", isDiscount: true);
                            }

                            PriceRow(t, "Tax", $"${receipt.TaxAmount:F2}");
                        });

                        // ── Total row
                        col.Item().PaddingTop(4)
                            .Background("#4F46E5")
                            .Padding(12)
                            .Row(row =>
                            {
                                row.RelativeItem()
                                    .Text("Total Amount")
                                    .FontSize(12).Bold().FontColor("#FFFFFF");

                                row.ConstantItem(100)
                                    .AlignRight()
                                    .Text($"${receipt.TotalAmount:F2}")
                                    .FontSize(12).Bold().FontColor("#FFFFFF");
                            });

                        // ── Payment status banner  
                        bool isPaid = receipt.PaymentStatus.Equals("Paid", StringComparison.OrdinalIgnoreCase);

                        col.Item().PaddingTop(6)
                            .Background(isPaid ? "#D1FAE5" : "#FEF3C7")
                            .Padding(10)
                            .Row(row =>
                            {
                                row.RelativeItem().Column(left =>
                                {
                                    left.Item()
                                        .Text(isPaid ? "✔  Payment Received" : "⏳  Payment Pending")
                                        .FontSize(11).Bold()
                                        .FontColor(isPaid ? "#065F46" : "#92400E");

                                    left.Item()
                                        .Text($"Method: {receipt.PaymentMethod}")
                                        .FontSize(9)
                                        .FontColor(isPaid ? "#047857" : "#B45309");
                                });

                                row.ConstantItem(70)
                                    .AlignRight()
                                    .AlignMiddle()
                                    .Background(isPaid ? "#059669" : "#D97706")
                                    .Padding(6)
                                    .Text(isPaid ? "PAID" : "PENDING")
                                    .FontSize(9).Bold().FontColor("#FFFFFF");
                            });

                        // ── Coupon note 
                        if (!string.IsNullOrWhiteSpace(receipt.AppliedCouponCode))
                        {
                            col.Item().PaddingTop(6)
                                .Background("#EEF2FF")
                                .Padding(8)
                                .Text($"Coupon applied: {receipt.AppliedCouponCode}")
                                .FontSize(9).FontColor("#4F46E5");
                        }

                        // ── Footer note 
                        col.Item().PaddingTop(28)
                            .Text("Thank you for choosing HomeCare. We hope you had a great experience!")
                            .FontSize(9).Italic().FontColor("#9CA3AF");
                    });

                    // Page numbers
                    page.Footer().AlignCenter().Text(x =>
                    {
                        x.Span("Page ").FontSize(8).FontColor("#9CA3AF");
                        x.CurrentPageNumber().FontSize(8).FontColor("#9CA3AF");
                        x.Span(" of ").FontSize(8).FontColor("#9CA3AF");
                        x.TotalPages().FontSize(8).FontColor("#9CA3AF");
                    });
                });
            });

            // Wrap MemoryStream in a using block to guarantee disposal after PDF bytes are captured.
            using MemoryStream ms = new MemoryStream();
            document.GeneratePdf(ms);
            return ms.ToArray();
        }

        //  Helpers 

        private static void DetailRow(TableDescriptor t, string label, string value)
        {
            t.Cell().PaddingVertical(5).Text(label)
                .SemiBold().FontColor("#374151");

            t.Cell().PaddingVertical(5).Text(value)
                .FontColor("#6B7280");
        }

        private static void PriceRow(
            TableDescriptor t, string label, string value, bool isDiscount = false)
        {
            t.Cell().PaddingVertical(5)
                .Text(label).FontColor("#374151");

            t.Cell().PaddingVertical(5).AlignRight()
                .Text(value).FontColor(isDiscount ? "#EF4444" : "#374151");
        }

        private static string FormatTime(TimeOnly time)
        {
            int h = time.Hour;
            string ampm = h >= 12 ? "PM" : "AM";
            int h12 = h % 12 == 0 ? 12 : h % 12;
            return $"{h12}:{time.Minute:D2} {ampm}";
        }
    }
}