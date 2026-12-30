using System.ComponentModel.DataAnnotations;
using HealthApi.Data.Models;

namespace HealthApi.Features.Routines;

public record RoutineRequest(
    [Required] string Name,
    [Required, MinLength(1, ErrorMessage = "Add at least one exercise.")] List<RoutineExerciseRequest> Exercises)
{
    public List<RoutineExercise> ToExercises() =>
        Exercises
            .DistinctBy(e => e.ExerciseId)
            .Select((exercise, order) => new RoutineExercise
            {
                ExerciseId = exercise.ExerciseId,
                Order = order,
                Sets = exercise.Sets.Select((set, setOrder) => new RoutineSet
                {
                    Order = setOrder,
                    Reps = set.Reps,
                    WeightKg = set.WeightKg,
                    Type = set.Type,
                    ToFailure = set.ToFailure
                }).ToList()
            })
            .ToList();
}

public record RoutineExerciseRequest(Guid ExerciseId, [Required] List<RoutineSetRequest> Sets);

public record RoutineSetRequest(
    [Range(1, int.MaxValue, ErrorMessage = "Reps must be greater than zero.")] int Reps,
    [Range(0.0, 10000.0)] decimal WeightKg,
    [EnumDataType(typeof(SetType), ErrorMessage = "Unknown set type.")] SetType Type,
    bool ToFailure);
