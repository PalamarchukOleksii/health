namespace HealthApi.Data.Models;

public class UserSettings
{
    public Guid UserId { get; set; }
    public required int[] QuickWaterMl { get; set; }
    public bool SwipeActions { get; set; }
    public bool SwipeLeftDeletes { get; set; }
    public required string Theme { get; set; }
    public required List<GlanceWidget> Widgets { get; set; }

    public virtual User User { get; set; } = null!;
}

public class GlanceWidget
{
    public required string Id { get; set; }
    public required string Type { get; set; }
    public int Days { get; set; }
    public required string[] Shown { get; set; }
}
