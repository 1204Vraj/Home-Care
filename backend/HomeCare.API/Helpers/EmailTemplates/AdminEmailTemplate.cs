using System.Reflection;

namespace HomeCare.API.Helpers.EmailTemplates
{
    public static class AdminEmailTemplate
    {
        public static string Build(string name, string email, string password)
        {
            Assembly assembly = Assembly.GetExecutingAssembly();
            string resourceName = "HomeCare.API.Helpers.EmailTemplates.AdminEmailTemplate.html";

            using Stream stream = assembly.GetManifestResourceStream(resourceName)
                ?? throw new InvalidOperationException($"Email template not found: {resourceName}");

            using StreamReader reader = new StreamReader(stream);
            string template = reader.ReadToEnd();

            return template
                .Replace("{{name}}", name)
                .Replace("{{email}}", email)
                .Replace("{{password}}", password)
                .Replace("{{year}}", DateTime.UtcNow.Year.ToString());
        }
    }
}