namespace HealthApi.Data.Models;

public class Workout
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public DateTimeOffset StartedAtUtc { get; set; }
    public DateTimeOffset? FinishedAtUtc { get; set; }

    public virtual User User { get; set; } = null!;
    public virtual ICollection<WorkoutSet> Sets { get; set; } = [];
}
