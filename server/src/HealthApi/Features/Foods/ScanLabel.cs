using System.ComponentModel.DataAnnotations;

namespace HealthApi.Features.Foods;

public static class ScanLabel
{
    public record Request([Required] byte[] Image);

    public record Response(decimal? ProteinGramsPer100Grams, decimal? CarbohydratesGramsPer100Grams, decimal? FatGramsPer100Grams);

    public static IResult Handle(Request request, LabelReader reader)
    {
        var label = reader.Read(request.Image);

        return label is null or (null, null, null)
            ? Results.Problem("Could not read protein, carbs or fat per 100 g from this photo.", statusCode: StatusCodes.Status422UnprocessableEntity)
            : Results.Ok(label);
    }
}
