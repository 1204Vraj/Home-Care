namespace HomeCare.API.Helpers.Common.Constants
{
    public static class EmailSubjects
    {
        public static string PasswordReset(string fullName) => $"{fullName}, Reset Your Password";
    }
}
