using HomeCare.API.Common.Constants;

namespace HomeCare.API.Exceptions
{
    public class NotFoundException : Exception
    {
        public NotFoundException()
            : base(ApiMessages.NotFound)
        {
        }
        public NotFoundException(string message)
            : base(message)
        {
        }
    }
}