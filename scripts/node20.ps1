# Helper scripts for running with Node 20 locally
# Usage: .\scripts\node20.ps1 <command>

$NODE20 = "C:\Users\User\AppData\Roaming\nvm\v20.11.0\node.exe"

function Run-WithNode20 {
    param([string]$script, [string[]]$args)
    & $NODE20 $script @args
}

# Dev server
# Run-WithNode20 "node_modules\next\dist\bin\next" "dev"

# Prisma generate
# Run-WithNode20 "node_modules\prisma\build\index.js" "generate"

# Prisma migrate dev
# Run-WithNode20 "node_modules\prisma\build\index.js" "migrate" "dev"

# Prisma db push
# Run-WithNode20 "node_modules\prisma\build\index.js" "db" "push"

# Prisma db seed
# Run-WithNode20 "node_modules\tsx\dist\cli.mjs" "prisma/seed.ts"
