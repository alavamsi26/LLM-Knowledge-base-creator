param(
    [int]$Port = 8000,
    [string]$Directory = "."
)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location $root

try {
    $python = Get-Command python -ErrorAction SilentlyContinue
    if (-not $python) {
        $python = Get-Command python3 -ErrorAction SilentlyContinue
    }

    if (-not $python) {
        Write-Error 'Python is required to run this preview server. Install Python and rerun this script.'
        exit 1
    }

    Write-Host "Serving '$Directory' on http://localhost:$Port"
    Write-Host 'Press Ctrl+C to stop.'
    & $python.Source -m http.server $Port --directory $Directory
}
finally {
    Pop-Location
}
