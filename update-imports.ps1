# PowerShell script to update import paths
$files = Get-ChildItem -Path "src\app" -Recurse -Filter "*.tsx"
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $content = $content -replace "from [''`]../../lib/", "from '@/lib/"
    $content = $content -replace "from [''`]../components/", "from '@/components/"
    $content = $content -replace "from [''`]../hooks/", "from '@/hooks/"
    $content = $content -replace "from [''`]../../components/", "from '@/components/"
    $content = $content -replace "from [''`]../../hooks/", "from '@/hooks/"
    Set-Content $file.FullName $content -NoNewline
}

Write-Host "Updated import paths in app files"

$componentFiles = Get-ChildItem -Path "src\components" -Recurse -Filter "*.tsx"
foreach ($file in $componentFiles) {
    $content = Get-Content $file.FullName -Raw
    $content = $content -replace "from [''`]../../lib/", "from '@/lib/"
    $content = $content -replace "from [''`]../components/", "from '@/components/"
    $content = $content -replace "from [''`]../hooks/", "from '@/hooks/"
    Set-Content $file.FullName $content -NoNewline
}

Write-Host "Updated import paths in component files"

$hookFiles = Get-ChildItem -Path "src\hooks" -Filter "*.ts"
foreach ($file in $hookFiles) {
    $content = Get-Content $file.FullName -Raw
    $content = $content -replace "from [''`]../lib/", "from '@/lib/"
    $content = $content -replace "from [''`]../components/", "from '@/components/"
    $content = $content -replace "from [''`]../hooks/", "from '@/hooks/"
    Set-Content $file.FullName $content -NoNewline
}

Write-Host "Updated import paths in hook files"