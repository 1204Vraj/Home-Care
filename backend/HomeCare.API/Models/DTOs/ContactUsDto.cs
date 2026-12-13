using System;
using System.ComponentModel.DataAnnotations;

namespace HomeCare.API.Models.DTOs
{
    public class ContactUsRequestDto
    {
        [Required]
        [MinLength(2)]
        public required string FirstName { get; set; }

        [Required]
        [MinLength(2)]
        public required string LastName { get; set; }

        [Required]
        [Phone]
        public required string Phone { get; set; }

        [Required]
        [EmailAddress]
        public required string Email { get; set; }

        [Required]
        public required string Message { get; set; }
    }

    public class ContactUsResponseDto
    {
        public bool Success { get; set; }
        public required string Message { get; set; }
    }

    public class ContactUsListItemDto
    {
        public int Id { get; set; }
        public required string FirstName { get; set; }
        public required string LastName { get; set; }
        public required string Email { get; set; }
        public required string Phone { get; set; }
        public required string Message { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}