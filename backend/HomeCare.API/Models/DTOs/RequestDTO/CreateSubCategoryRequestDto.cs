using System.ComponentModel.DataAnnotations;

public class CreateSubCategoryRequestDto
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    public int CategoryId { get; set; }
}