param(
 [Parameter(Mandatory)][string]$RuntimeZip,
 [Parameter(Mandatory)][string]$Output,
 [string]$Node='node',
 [string]$Page
)
$ErrorActionPreference='Stop'
$runtime=(Resolve-Path -LiteralPath $RuntimeZip).Path
if((Get-FileHash -LiteralPath $runtime -Algorithm SHA256).Hash -ne '995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'){
 throw 'Expected the official Electron 45.8.2 win32 x64 ZIP. Incorrect SHA-256.'
}
[IO.Directory]::CreateDirectory($Output) | Out-Null
$dir=(Resolve-Path -LiteralPath $Output).Path
$root=Join-Path $dir 'CrimsonEcho'
if(Test-Path -LiteralPath $root){throw 'Choose a new output folder. Existing build was left intact.'}
if(!$Page){
 $Page=Join-Path $dir 'game.html'
 & $Node (Join-Path $PSScriptRoot '..\chapter-build.cjs') $Page
 if($LASTEXITCODE){throw 'Game build failed'}
}
if((Get-Item -LiteralPath $Page).Length -lt 100000000){throw 'Missing offline resources'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::ExtractToDirectory($runtime,$root)
Rename-Item -LiteralPath (Join-Path $root 'electron.exe') -NewName 'CrimsonEcho.exe'
$dest=Join-Path $root 'resources\app'
[IO.Directory]::CreateDirectory($dest) | Out-Null
foreach($file in @('package.json','main.cjs')){
 Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination $dest
}
Copy-Item -LiteralPath $Page -Destination (Join-Path $dest 'game.html')
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'Play.txt') -Destination $root
$zip=Join-Path $dir 'CrimsonEcho-B9.5.1-Windows-x64.zip'
[IO.Compression.ZipFile]::CreateFromDirectory($root,$zip,[IO.Compression.CompressionLevel]::Optimal,$true)
$sha=(Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash.ToLowerInvariant()
[IO.File]::WriteAllText("$zip.sha256","$sha  $(Split-Path -Leaf $zip)" + [Environment]::NewLine,[Text.Encoding]::ASCII)
Get-Item -LiteralPath $zip | Select-Object Name,Length
Write-Output $sha
