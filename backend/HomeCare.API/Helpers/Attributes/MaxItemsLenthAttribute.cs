using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Helpers.Attributes
{
    public class MaxItemLengthAttribute : ValidationAttribute
    {
        private readonly int _maxLength;

        public MaxItemLengthAttribute(int maxLength)
        {
            _maxLength = maxLength;
        }

        protected override ValidationResult? IsValid(
            object? value,
            ValidationContext validationContext
        )
        {
            if (value is not List<string> list)
                return ValidationResult.Success;

            bool hasInvalidItem = list.Any(item => item.Length > _maxLength);

            if (hasInvalidItem)
            {
                return new ValidationResult($"Each item must be at most {_maxLength} characters.");
            }

            return ValidationResult.Success;
        }
    }
}
