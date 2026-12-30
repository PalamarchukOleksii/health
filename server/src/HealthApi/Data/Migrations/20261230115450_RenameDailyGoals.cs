using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230115450_RenameDailyGoals : Migration
{
    // Written by hand, the generated version drops the table with its data.
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.RenameTable(name: "DailyGoals", newName: "Goals");
        migrationBuilder.Sql("""ALTER TABLE "Goals" RENAME CONSTRAINT "PK_DailyGoals" TO "PK_Goals";""");
        migrationBuilder.Sql("""ALTER TABLE "Goals" RENAME CONSTRAINT "FK_DailyGoals_Users_UserId" TO "FK_Goals_Users_UserId";""");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""ALTER TABLE "Goals" RENAME CONSTRAINT "FK_Goals_Users_UserId" TO "FK_DailyGoals_Users_UserId";""");
        migrationBuilder.Sql("""ALTER TABLE "Goals" RENAME CONSTRAINT "PK_Goals" TO "PK_DailyGoals";""");
        migrationBuilder.RenameTable(name: "Goals", newName: "DailyGoals");
    }
}
