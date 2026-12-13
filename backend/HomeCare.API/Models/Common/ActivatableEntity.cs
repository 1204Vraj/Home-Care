namespace HomeCare.API.Models.Common
{
    public abstract class ActivatableEntity : BaseEntity
    {
        public bool IsActive { get; set; } = true;
    }
}