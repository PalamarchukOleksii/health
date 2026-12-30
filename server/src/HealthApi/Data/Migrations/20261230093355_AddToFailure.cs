using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230093355_AddToFailure : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<bool>(
            name: "ToFailure",
            table: "WorkoutSets",
            type: "boolean",
            nullable: false,
            defaultValue: false);

        // Failure used to be a set type.
        migrationBuilder.Sql("""UPDATE "WorkoutSets" SET "Type" = 0, "ToFailure" = TRUE WHERE "Type" = 3""");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "ToFailure",
            table: "WorkoutSets");
    }
}
