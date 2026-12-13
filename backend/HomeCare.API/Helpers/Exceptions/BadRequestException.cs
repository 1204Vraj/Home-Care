using HomeCare.API.Common.Constants;

namespace HomeCare.API.Exceptions
{
    public class BadRequestException : Exception
    {
        public BadRequestException()
            : base(ApiMessages.BadRequest)
        {
        }

        public BadRequestException(string message)
            : base(message)
        {
        }
    }
}