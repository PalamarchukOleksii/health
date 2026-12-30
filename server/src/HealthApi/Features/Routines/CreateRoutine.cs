using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Routines;

public static class CreateRoutine
{
    public record Request(
        [Required] string Name,
        [Required, MinLength(1, ErrorMessage = "Add at least one exercise.")] List<ExerciseRequest> Exercises)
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

    public record ExerciseRequest(Guid ExerciseId, [Required] List<SetRequest> Sets);

    public record SetRequest(
        [Range(1, int.MaxValue, ErrorMessage = "Reps must be greater than zero.")] int Reps,
        [Range(0.0, 10000.0)] decimal WeightKg,
        [EnumDataType(typeof(SetType), ErrorMessage = "Unknown set type.")] SetType Type,
        bool ToFailure);

    public static async Task<IResult> Handle(Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var exercises = request.ToExercises();
        var exerciseIds = exercises.Select(e => e.ExerciseId).ToList();

        if (await db.Exercises.Where(Exercise.VisibleTo(user.UserId)).CountAsync(e => exerciseIds.Contains(e.Id), ct) != exerciseIds.Count)
        {
            return Results.Problem("Unknown exercise.", statusCode: StatusCodes.Status400BadRequest);
        }

        var routine = new Routine { UserId = user.UserId, Name = request.Name.Trim(), Exercises = exercises };

        db.Routines.Add(routine);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { routine.Id });
    }
}
