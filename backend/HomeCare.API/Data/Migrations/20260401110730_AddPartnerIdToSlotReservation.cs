using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HomeCare.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPartnerIdToSlotReservation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "service_partner_id",
                table: "slot_reservations",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "ix_slot_reservations_service_partner_id",
                table: "slot_reservations",
                column: "service_partner_id");

            migrationBuilder.AddForeignKey(
                name: "fk_slot_reservations_service_partners_service_partner_id",
                table: "slot_reservations",
                column: "service_partner_id",
                principalTable: "service_partners",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_slot_reservations_service_partners_service_partner_id",
                table: "slot_reservations");

            migrationBuilder.DropIndex(
                name: "ix_slot_reservations_service_partner_id",
                table: "slot_reservations");

            migrationBuilder.DropColumn(
                name: "service_partner_id",
                table: "slot_reservations");
        }
    }
}
