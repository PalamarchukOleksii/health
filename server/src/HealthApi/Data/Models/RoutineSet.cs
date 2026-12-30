namespace HealthApi.Data.Models;

public class RoutineSet
{
    public Guid Id { get; set; }
    public Guid RoutineId { get; set; }
    public Guid ExerciseId { get; set; }
    public int Order { get; set; }
    public SetType Type { get; set; }
    public bool ToFailure { get; set; }
    public int Reps { get; set; }
    public decimal WeightKg { get; set; }

    public virtual RoutineExercise RoutineExercise { get; set; } = null!;
}
