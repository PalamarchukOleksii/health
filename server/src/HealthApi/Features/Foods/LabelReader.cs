using System.Globalization;
using System.Text.RegularExpressions;
using RapidOcrNet;
using Sdcb.SimdPaddleOCR.Models.EastSlavicV5;
using SkiaSharp;

namespace HealthApi.Features.Foods;

public sealed partial class LabelReader : IDisposable
{
    private const int MaxSide = 3000;

    private readonly Lock _lock = new();
    private readonly RapidOcr _cyrillic = LoadCyrillic();
    private readonly RapidOcr _latin = Load(PathOf("latin_PP-OCRv5_rec_mobile_infer.onnx"), PathOf("ppocrv5_latin_dict.txt"));

    public ScanLabel.Response? Read(byte[] image)
    {
        using var photo = Decode(image);
        if (photo is null) return null;

        lock (_lock)
        {
            var lines = _cyrillic.Detect(photo, RapidOcrOptions.Default).TextBlocks;
            if (lines.Any(l => CyrillicProtein.IsMatch(l.Text) || CyrillicCarbohydrates.IsMatch(l.Text) || CyrillicFat.IsMatch(l.Text)))
                return Parse(lines, CyrillicProtein, CyrillicCarbohydrates, CyrillicFat);

            return Parse(_latin.Detect(photo, RapidOcrOptions.Default).TextBlocks, LatinProtein, LatinCarbohydrates, LatinFat);
        }
    }

    public void Dispose()
    {
        _cyrillic.Dispose();
        _latin.Dispose();
    }

    private static RapidOcr LoadCyrillic()
    {
        var folder = Directory.CreateTempSubdirectory();
        try
        {
            return Load(
                Save(EastSlavicV5Model.OpenRead(), Path.Combine(folder.FullName, "model.onnx")),
                Save(EastSlavicV5Model.OpenDictionary(), Path.Combine(folder.FullName, "dictionary.txt")));
        }
        finally
        {
            folder.Delete(true);
        }
    }

    private static string Save(Stream content, string path)
    {
        using (content)
        using (var file = File.Create(path))
            content.CopyTo(file);
        return path;
    }

    private static string PathOf(string file) => Path.Combine(AppContext.BaseDirectory, "models", "v5", file);

    private static RapidOcr Load(string model, string dictionary)
    {
        var ocr = new RapidOcr();
        ocr.InitModels(PathOf("ch_PP-OCRv5_mobile_det.onnx"), PathOf("ch_PP-LCNet_x0_25_textline_ori_cls_mobile.onnx"), model, dictionary, new Microsoft.ML.OnnxRuntime.SessionOptions { EnableCpuMemArena = false, LogSeverityLevel = Microsoft.ML.OnnxRuntime.OrtLoggingLevel.ORT_LOGGING_LEVEL_ERROR });
        return ocr;
    }

    private static SKBitmap? Decode(byte[] image)
    {
        using var data = SKData.CreateCopy(image);
        using var codec = SKCodec.Create(data);
        if (codec is null) return null;

        var size = codec.GetScaledDimensions(Math.Min(1f, (float)MaxSide / Math.Max(codec.Info.Width, codec.Info.Height)));
        if ((long)size.Width * size.Height > 4L * MaxSide * MaxSide) return null;

        var bitmap = SKBitmap.Decode(codec, new SKImageInfo(size.Width, size.Height));
        var degrees = codec.EncodedOrigin switch
        {
            SKEncodedOrigin.RightTop => 90,
            SKEncodedOrigin.BottomRight => 180,
            SKEncodedOrigin.LeftBottom => 270,
            _ => 0
        };
        if (bitmap is null || degrees == 0) return bitmap;

        using (bitmap)
        {
            var upright = degrees == 180 ? new SKBitmap(size.Width, size.Height) : new SKBitmap(size.Height, size.Width);
            using var canvas = new SKCanvas(upright);
            canvas.Translate(upright.Width / 2f, upright.Height / 2f);
            canvas.RotateDegrees(degrees);
            canvas.DrawBitmap(bitmap, -size.Width / 2f, -size.Height / 2f);
            return upright;
        }
    }

    private static ScanLabel.Response? Parse(TextBlock[] lines, Regex protein, Regex carbohydrates, Regex fat)
    {
        var headers = Cells(lines, Per100);
        if (headers.Count == 0) return null;

        var names = lines.Where(l => Word.IsMatch(l.Text)).Select(l => (l.Text, Height: Distance(l.BoxPoints[0], l.BoxPoints[3]), At: Center(l, 0, l.Text.Length), Line: l)).ToList();
        var values = Cells(lines.Where(l => !Word.IsMatch(l.Text)), Number);
        var slopeAt = FindSlope(lines, names.Select(n => n.At).ToList(), values.Select(v => v.At).ToList());

        double Offset(SKPoint name, SKPoint value) => Math.Abs(name.Y + slopeAt(name.Y) * (value.X - name.X) - value.Y);

        decimal? Find(Regex nutrient) => names
            .Select(name => (Name: name, Match: nutrient.Match(name.Text)))
            .Where(n => n.Match.Success)
            .Select(n =>
            {
                var end = n.Match.Index + n.Match.Length;
                var nextWord = Word.Match(n.Name.Text, end);
                var sameLine = Cells([n.Name.Line], Number)
                    .Where(v => v.Index >= end && (!nextWord.Success || v.Index < nextWord.Index));
                var sameRow = values
                    .Where(v => v.At.X > n.Name.At.X && Offset(n.Name.At, v.At) < 0.8 * n.Name.Height)
                    .Where(v => names.Where(o => o.At.X < v.At.X).MinBy(o => Offset(o.At, v.At)).Line == n.Name.Line);

                return sameLine.Concat(sameRow)
                    .OrderBy(v => headers.Min(h => Math.Abs(h.At.X - v.At.X + slopeAt(v.At.Y) * (h.At.Y - v.At.Y))))
                    .Select(v => (decimal?)decimal.Parse(v.Text.Replace(',', '.'), CultureInfo.InvariantCulture))
                    .FirstOrDefault();
            })
            .FirstOrDefault(value => value <= 100);

        return new(Find(protein), Find(carbohydrates), Find(fat));
    }

    private static Func<double, double> FindSlope(TextBlock[] lines, List<SKPoint> names, List<SKPoint> values)
    {
        var widest = lines.MaxBy(l => Distance(l.BoxPoints[0], l.BoxPoints[1]))!.BoxPoints;
        var start = (double)(widest[1].Y - widest[0].Y) / Math.Max(1, widest[1].X - widest[0].X);
        var top = names.Concat(values).Min(p => p.Y);
        var height = Math.Max(1, names.Concat(values).Max(p => p.Y) - top);

        var best = (
            from tilt in Enumerable.Range(-14, 29).Select(i => i * 0.005)
            from change in Enumerable.Range(-10, 21).Select(i => i * 0.01)
            let slope = (Func<double, double>)(y => start + tilt + change * ((y - top) / height - 0.5))
            let distance = values.Sum(v => names.Where(n => n.X < v.X).Select(n => Math.Abs(n.Y + slope(n.Y) * (v.X - n.X) - v.Y)).DefaultIfEmpty().Min())
            select (slope, cost: distance + values.Count * 20 * (Math.Abs(tilt) + Math.Abs(change)))).MinBy(s => s.cost);
        return best.slope;
    }

    private static List<(string Text, int Index, SKPoint At)> Cells(IEnumerable<TextBlock> lines, Regex pattern) => lines
        .SelectMany(l => pattern.Matches(l.Text).Select(m => (m.Value, m.Index, Center(l, m.Index, m.Length))))
        .ToList();

    private static SKPoint Center(TextBlock line, int index, int length)
    {
        var p = line.BoxPoints;
        var t = (index + length / 2f) / line.Text.Length;
        return new(((p[0].X + p[3].X) * (1 - t) + (p[1].X + p[2].X) * t) / 2, ((p[0].Y + p[3].Y) * (1 - t) + (p[1].Y + p[2].Y) * t) / 2);
    }

    private static double Distance(SKPointI a, SKPointI b) => Math.Sqrt(Math.Pow(a.X - b.X, 2) + Math.Pow(a.Y - b.Y, 2));

    [GeneratedRegex(@"(?<!\d)100(?!\d|[.,]\d|\s*%)")]
    private static partial Regex Per100 { get; }

    [GeneratedRegex(@"(?<![\d.,])\d{1,3}([.,]\d{1,2})?(?!\d|[.,]\d|\s*%)")]
    private static partial Regex Number { get; }

    [GeneratedRegex(@"\p{L}{3}")]
    private static partial Regex Word { get; }

    [GeneratedRegex(@"(?:^|[/,;:.(])\s*(?:б[іиi]лк(?:и|[іиi]в)|б[іиi]лок)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex CyrillicProtein { get; }

    [GeneratedRegex(@"(?:^|[/,;:.(])\s*вуглевод(?:и|[іиi]в)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex CyrillicCarbohydrates { get; }

    [GeneratedRegex(@"(?:^|[/,;:.(])\s*жир(?:и|[іиi]в)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex CyrillicFat { get; }

    [GeneratedRegex(@"(?:^|[/,;:.(])\s*(?:proteins?|eiwei(?:ß|ss|b))\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex LatinProtein { get; }

    [GeneratedRegex(@"(?:^|[/,;:.(])\s*(?:(?:total\s*)?carbohydrates?|kohlenhydrate)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex LatinCarbohydrates { get; }

    [GeneratedRegex(@"(?:^|[/,;:.(])\s*(?:(?:total\s*)?fat|fett)\b", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex LatinFat { get; }
}
