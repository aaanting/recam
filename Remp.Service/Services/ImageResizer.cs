using SkiaSharp;

namespace Remp.Service.Services
{
    public static class ImageResizer
    {
        private const float MaxSide = 1920;
        private const int JpegQuality = 80;

        public static byte[] ResizeForWeb(Stream photoStream)
        {
            using var data = SKData.Create(photoStream);
            using var codec = SKCodec.Create(data)
                ?? throw new InvalidOperationException("The photo could not be read.");
            using var photo = SKBitmap.Decode(codec);
            using var image = SKImage.FromBitmap(photo);

            var scale = Math.Min(1, MaxSide / Math.Max(photo.Width, photo.Height));
            var width = Math.Max(1, (int)(photo.Width * scale));
            var height = Math.Max(1, (int)(photo.Height * scale));

            var rotation = codec.EncodedOrigin switch
            {
                SKEncodedOrigin.RightTop => 90,
                SKEncodedOrigin.BottomRight => 180,
                SKEncodedOrigin.LeftBottom => 270,
                _ => 0
            };
            var isSideways = rotation == 90 || rotation == 270;
            var newWidth = isSideways ? height : width;
            var newHeight = isSideways ? width : height;

            using var surface = SKSurface.Create(new SKImageInfo(newWidth, newHeight));
            var canvas = surface.Canvas;
            canvas.Clear(SKColors.White);
            canvas.Translate(newWidth / 2f, newHeight / 2f);
            canvas.RotateDegrees(rotation);
            canvas.DrawImage(
                image,
                SKRect.Create(-width / 2f, -height / 2f, width, height),
                new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));

            using var result = surface.Snapshot();
            using var jpeg = result.Encode(SKEncodedImageFormat.Jpeg, JpegQuality);
            return jpeg.ToArray();
        }
    }
}
