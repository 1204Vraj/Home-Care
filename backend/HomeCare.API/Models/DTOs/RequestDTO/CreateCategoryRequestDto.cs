using System.ComponentModel.DataAnnotations;

public class CreateCategoryRequestDto
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    public int ServiceTypeId { get; set; }
}
