# Opens the first example as a window on Windows, drags a node and looks whether the picture shows it.
# The larger example does not build there: Blood 0.0.30 refuses its own package `ui.desktop` on Windows.
# Usage: pwsh tests/window.ps1
$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot/.."
$out = New-Item -ItemType Directory -Force target/window
blood build hello_example.main -o target/window/hello.exe
if ($LASTEXITCODE) { exit 1 }

Add-Type -AssemblyName System.Drawing
Add-Type -Namespace Win -Name Api -MemberDefinition @'
[StructLayout(LayoutKind.Sequential)] public struct Point { public int X, Y; }
[DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr value);
[DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr window, ref Point point);
[DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr window);
[DllImport("user32.dll")] public static extern uint GetDpiForWindow(IntPtr window);
[DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
[DllImport("user32.dll")] public static extern void mouse_event(uint flags, int x, int y, uint data, UIntPtr extra);
[DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);
'@
[void][Win.Api]::SetProcessDpiAwarenessContext([IntPtr](-4))

$app = Start-Process target/window/hello.exe -PassThru
try {
    foreach ($i in 1..60) {
        Start-Sleep -Milliseconds 500
        $app.Refresh()
        if ($app.HasExited) { throw "the program has ended with $($app.ExitCode)" }
        if ($app.MainWindowHandle -ne 0) { break }
    }
    if ($app.MainWindowHandle -eq 0) { throw 'there is no window' }
    $window = $app.MainWindowHandle
    [void][Win.Api]::SetForegroundWindow($window)
    Start-Sleep 3
    $origin = New-Object Win.Api+Point
    [void][Win.Api]::ClientToScreen($window, [ref]$origin)
    $scale = [Win.Api]::GetDpiForWindow($window) / 96
    "window at $($origin.X), $($origin.Y), scale $scale"

    function At($x, $y) { [int]($origin.X + $x * $scale), [int]($origin.Y + $y * $scale) }
    function MoveTo($x, $y) { $p = At $x $y; [void][Win.Api]::SetCursorPos($p[0], $p[1]); [Win.Api]::mouse_event(1, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 100 }
    # The number of colors in a rectangle of the window.
    function Colors($name, $x, $y, $w, $h) {
        $p = At $x $y
        $picture = New-Object System.Drawing.Bitmap ([int]($w * $scale)), ([int]($h * $scale))
        $g = [System.Drawing.Graphics]::FromImage($picture)
        $g.CopyFromScreen($p[0], $p[1], 0, 0, $picture.Size)
        $picture.Save("$out/$name.png")
        $seen = @{}
        for ($i = 0; $i -lt $picture.Width; $i++) { for ($j = 0; $j -lt $picture.Height; $j++) { $seen[$picture.GetPixel($i, $j).ToArgb()] = 1 } }
        $seen.Count
    }

    [void](Colors 'whole' 0 0 800 480)
    $before = Colors 'before' 130 195 140 66
    MoveTo 200 204
    [Win.Api]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero)
    foreach ($y in 250, 300, 364) { MoveTo 200 $y }
    [Win.Api]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero)
    Start-Sleep 1
    $left = Colors 'left' 130 195 140 66
    $there = Colors 'there' 130 355 140 66
    # Ctrl+Z
    [Win.Api]::keybd_event(0x11, 0, 0, [UIntPtr]::Zero); [Win.Api]::keybd_event(0x5A, 0, 0, [UIntPtr]::Zero)
    [Win.Api]::keybd_event(0x5A, 0, 2, [UIntPtr]::Zero); [Win.Api]::keybd_event(0x11, 0, 2, [UIntPtr]::Zero)
    Start-Sleep 1
    [void](Colors 'end' 0 0 800 480)
    $back = Colors 'back' 130 195 140 66
    "colors: $before at the start, $left there after dragging, $there at the new place, $back after Ctrl+Z"
    if ($before -lt 15) { throw 'the window stays empty' }
    if ($left -ge $before -or $there -lt 15) { throw 'the node did not move' }
    if ($back -lt 15) { throw 'Ctrl+Z did not bring it back' }
    'ok: the window shows the graph, and a node can be dragged'
} finally {
    if (-not $app.HasExited) { $app.Kill() }
}
