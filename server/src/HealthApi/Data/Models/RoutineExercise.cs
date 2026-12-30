namespace HealthApi.Data.Models;

public class RoutineExercise
{
    public Guid RoutineId { get; set; }
    public Guid ExerciseId { get; set; }
    public int Order { get; set; }

    public virtual Routine Routine { get; set; } = null!;
    public virtual Exercise Exercise { get; set; } = null!;
    public virtual ICollection<RoutineSet> Sets { get; set; } = [];
}
