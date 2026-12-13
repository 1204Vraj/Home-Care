using System.Reflection;

namespace HomeCare.API.Helpers.EmailTemplates
{
    public static class CustomerEmailTemplate
    {
        public static string Build(string otp)
        {
            Assembly assembly = Assembly.GetExecutingAssembly();
            string resourceName = "HomeCare.API.Helpers.EmailTemplates.CustomerEmailTemplate.html";

            using Stream stream = assembly.GetManifestResourceStream(resourceName)
                ?? throw new InvalidOperationException($"Email template not found: {resourceName}");

            using StreamReader reader = new StreamReader(stream);
            string template = reader.ReadToEnd();

            return template
                .Replace("{{otp}}", otp)
                .Replace("{{year}}", DateTime.UtcNow.Year.ToString());
        }
    }
}