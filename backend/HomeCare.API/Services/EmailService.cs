using HomeCare.API.Common.Constants;
using HomeCare.API.Helpers.EmailTemplates;
using HomeCare.API.Services.Interfaces;
using System.Net;
using System.Net.Mail;

namespace HomeCare.API.Services
{
    public class EmailService : IEmailService
    {
        private readonly string? _host;
        private readonly int _port;
        private readonly string? _email;
        private readonly string? _password;
        private readonly string _senderName;

        public EmailService(IConfiguration configuration)
        {
            IConfigurationSection smtp = configuration.GetSection(SystemConstants.SmtpSection);

            _host = smtp[SystemConstants.SmtpHost];
            _port = int.Parse(smtp[SystemConstants.SmtpPort] ?? SystemConstants.DefaultSmtpPort);
            _email = smtp[SystemConstants.SmtpEmail];
            _password = smtp[SystemConstants.SmtpPassword];
            _senderName = smtp[SystemConstants.SmtpSenderName] ?? "HomeCare";
        }
        public async Task SendAsync(string to, string subject, string body)
        {
            string template = CustomerEmailTemplate.Build(body);
            await SendMailAsync(to, subject, template);
        }
        public async Task SendRawAsync(string to, string subject, string html)
        {
            await SendMailAsync(to, subject, html);
        }

        private async Task SendMailAsync(string to, string subject, string html)
        {
            SmtpClient client = new SmtpClient(_host, _port)
            {
                Credentials = new NetworkCredential(_email, _password),
                EnableSsl = true
            };

            MailMessage message = new MailMessage
            {
                From = new MailAddress(
                    _email ?? throw new InvalidOperationException(ApiMessages.ErrSmtpEmailNotConfigured),
                    _senderName
                ),
                To = { to },
                Subject = subject,
                Body = html,
                IsBodyHtml = true
            };

            await client.SendMailAsync(message);
        }
    }
}