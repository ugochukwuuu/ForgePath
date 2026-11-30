# Windows asset-authoring utility. Geometry and colours match icon.svg.
Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path -Parent $PSScriptRoot
function New-BrandImage([int]$Size) {
  $bitmap = [System.Drawing.Bitmap]::new($Size*4,$Size*4)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.ScaleTransform($Size*4/128.0,$Size*4/128.0)
  $tile = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $tile.AddArc(1,1,54,54,180,90)
  $tile.AddArc(73,1,54,54,270,90)
  $tile.AddArc(73,73,54,54,0,90)
  $tile.AddArc(1,73,54,54,90,90)
  $tile.CloseFigure()
  $background = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#26352f'))
  $foreground = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#faf7ef'))
  $edge = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml('#9ca89f'),2)
  $graphics.FillPath($background,$tile)
  $graphics.DrawPath($edge,$tile)
  $points = [System.Drawing.PointF[]]@(
    [System.Drawing.PointF]::new(32,96),[System.Drawing.PointF]::new(32,32),
    [System.Drawing.PointF]::new(96,32),[System.Drawing.PointF]::new(80,48),
    [System.Drawing.PointF]::new(48,48),[System.Drawing.PointF]::new(48,64),
    [System.Drawing.PointF]::new(80,64),[System.Drawing.PointF]::new(64,80),
    [System.Drawing.PointF]::new(48,80),[System.Drawing.PointF]::new(48,96))
  $graphics.FillPolygon($foreground,$points)
  $result = [System.Drawing.Bitmap]::new($Size,$Size)
  $resize = [System.Drawing.Graphics]::FromImage($result)
  $resize.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $resize.DrawImage($bitmap,0,0,$Size,$Size)
  $resize.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
  $background.Dispose(); $foreground.Dispose(); $edge.Dispose(); $tile.Dispose()
  return $result
}
$touch = New-BrandImage 180
$touch.Save((Join-Path $projectRoot 'apple-touch-icon.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$touch.Dispose()
$sizes = @(16,32,48)
$images = @()
foreach ($size in $sizes) {
  $bitmap = New-BrandImage $size
  $stream = [System.IO.MemoryStream]::new()
  $bitmap.Save($stream,[System.Drawing.Imaging.ImageFormat]::Png)
  $images += ,$stream.ToArray()
  $stream.Dispose(); $bitmap.Dispose()
}
$writer = [System.IO.BinaryWriter]::new([System.IO.File]::Create((Join-Path $projectRoot 'favicon.ico')))
$writer.Write([uint16]0); $writer.Write([uint16]1); $writer.Write([uint16]$sizes.Count)
$offset = 6 + 16*$sizes.Count
for ($i=0; $i -lt $sizes.Count; $i++) {
  $writer.Write([byte]$sizes[$i]); $writer.Write([byte]$sizes[$i])
  $writer.Write([byte]0); $writer.Write([byte]0)
  $writer.Write([uint16]1); $writer.Write([uint16]32)
  $writer.Write([uint32]$images[$i].Length); $writer.Write([uint32]$offset)
  $offset += $images[$i].Length
}
foreach ($bytes in $images) { $writer.Write([byte[]]$bytes) }
$writer.Dispose()
Write-Output 'Generated favicon.ico (16, 32, 48 px) and apple-touch-icon.png (180 px).'
