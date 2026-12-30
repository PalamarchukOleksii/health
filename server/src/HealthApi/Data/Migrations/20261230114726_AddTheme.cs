using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230114726_AddTheme : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Theme",
            table: "UserSettings",
            type: "text",
            nullable: false,
            defaultValue: "system");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "Theme",
            table: "UserSettings");
    }
}
