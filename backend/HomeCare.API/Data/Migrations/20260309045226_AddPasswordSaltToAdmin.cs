using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HomeCare.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPasswordSaltToAdmin : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "password_salt",
                table: "admins",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "password_salt",
                table: "admins");
        }
    }
}
