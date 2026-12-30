namespace HealthApi.Data.Models;

public class WorkoutSet
{
    public Guid Id { get; set; }
    public Guid WorkoutId { get; set; }
    public Guid ExerciseId { get; set; }
    public int Order { get; set; }
    // Not done yet.
    public bool IsPlanned { get; set; }
    public SetType Type { get; set; }
    public bool ToFailure { get; set; }
    public int Reps { get; set; }
    public decimal WeightKg { get; set; }

    public virtual Workout Workout { get; set; } = null!;
    public virtual Exercise Exercise { get; set; } = null!;
}
