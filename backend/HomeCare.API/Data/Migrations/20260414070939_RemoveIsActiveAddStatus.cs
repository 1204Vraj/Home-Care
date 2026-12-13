using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HomeCare.API.data.Migrations
{
    /// <inheritdoc />
    public partial class RemoveIsActiveAddStatus : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "is_active",
                table: "service_partners");

            migrationBuilder.AddColumn<int>(
                name: "status",
                table: "service_partners",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "status",
                table: "service_partners");

            migrationBuilder.AddColumn<bool>(
                name: "is_active",
                table: "service_partners",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }
    }
}
