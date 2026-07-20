# Comprehensive import path fixer
$files = Get-ChildItem -Path "src" -Recurse -Filter "*.tsx","*.ts"
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    # Fix all relative imports to use @ alias
    $content = $content -replace "from [''`]../../lib/", "from '@/lib/"
    $content = $content -replace "from [''`]../lib/", "from '@/lib/"
    $content = $content -replace "from [''`]../../components/", "from '@/components/"
    $content = $content -replace "from [''`]../components/", "from '@/components/"
    $content = $content -replace "from [''`]../../hooks/", "from '@/hooks/"
    $content = $content -replace "from [''`]../hooks/", "from '@/hooks/"
    $content = $content -replace "from [''`]../../context/", "from '@/components/"
    $content = $content -replace "from [''`]../context/", "from '@/components/"
    
    if ($content -ne $originalContent) {
        Set-Content $file.FullName $content -NoNewline
        Write-Host "Updated: $($file.Name)"
    }
}

Write-Host "Import path update complete"