using System.Net;
using System.Net.Mail;
using HomeCare.API.Common.Constants;
using HomeCare.API.Common.Settings;
using HomeCare.API.Helpers.Common.Constants;
using HomeCare.API.Services.Interfaces;
using Microsoft.Extensions.Options;

namespace HomeCare.API.Services
{
    public class AdminEmailService : IAdminEmailService
    {
        private readonly SmtpSettings _smtp;

        public AdminEmailService(IOptions<SmtpSettings> smtpOptions)
        {
            _smtp = smtpOptions.Value;
        }

        public async Task SendPasswordResetEmailAsync(string to, string adminName, string resetLink)
        {
            string templatePath = Path.Combine(
                AppContext.BaseDirectory,
                SystemConstants.PasswordResetEmailTemplatePath
            );

            string htmlBody = await File.ReadAllTextAsync(templatePath);

            htmlBody = htmlBody
                .Replace("{{AdminName}}", adminName)
                .Replace("{{ResetLink}}", resetLink)
                .Replace(
                    "{{ExpiryMinutes}}",
                    SystemConstants.PasswordResetTokenExpiryMinutes.ToString()
                );

            string subject = EmailSubjects.PasswordReset(adminName);

            using SmtpClient client = new SmtpClient(_smtp.Host, _smtp.Port)
            {
                Credentials = new NetworkCredential(_smtp.Email, _smtp.Password),
                EnableSsl = true,
            };

            using MailMessage message = new MailMessage(
                from: _smtp.Email,
                to: to,
                subject: subject,
                body: htmlBody
            );
            message.IsBodyHtml = true;

            await client.SendMailAsync(message);
        }
    }
}
