$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://localhost:3000/')
$listener.Start()
Write-Host ""
Write-Host "======================================"
Write-Host "  Rock Blook Server Running!"
Write-Host "  Open in browser: http://localhost:3000/"
Write-Host "  Press Ctrl+C to stop"
Write-Host "======================================"
Write-Host ""

$root = "c:\Users\sl101\OneDrive\Rock Blook"

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    $path = $request.Url.LocalPath
    if ($path -eq '/') { $path = '/index.html' }

    $filePath = Join-Path $root $path.TrimStart('/')

    if (Test-Path $filePath) {
        $content = [System.IO.File]::ReadAllBytes($filePath)
        $ext = [System.IO.Path]::GetExtension($filePath).ToLower()

        $mime = switch ($ext) {
            '.html' { 'text/html; charset=utf-8' }
            '.css'  { 'text/css; charset=utf-8' }
            '.js'   { 'application/javascript; charset=utf-8' }
            '.png'  { 'image/png' }
            '.jpg'  { 'image/jpeg' }
            '.gif'  { 'image/gif' }
            '.svg'  { 'image/svg+xml' }
            '.ico'  { 'image/x-icon' }
            '.json' { 'application/json' }
            '.mp3'  { 'audio/mpeg' }
            '.wav'  { 'audio/wav' }
            '.webp' { 'image/webp' }
            default { 'application/octet-stream' }
        }

        $response.ContentType = $mime
        $response.ContentLength64 = $content.Length
        $response.OutputStream.Write($content, 0, $content.Length)
        Write-Host "200 OK - $path"
    }
    else {
        $response.StatusCode = 404
        $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $path")
        $response.OutputStream.Write($msg, 0, $msg.Length)
        Write-Host "404 NOT FOUND - $path"
    }

    $response.OutputStream.Close()
}
