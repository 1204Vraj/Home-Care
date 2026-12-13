using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HomeCare.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddIsDeletedToPayments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_deleted",
                table: "payments",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "is_deleted",
                table: "payments");
        }
    }
}
