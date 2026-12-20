<#
.SYNOPSIS
  Applies local Cloudflare D1 migrations, runs the synthetic dev seed, and verifies integrity.

.DESCRIPTION
  Runs Wrangler D1 local migration and seed commands against `thuli-db-local`
  using `infrastructure/wrangler/wrangler.toml`, then queries row counts and
  `PRAGMA foreign_key_check` to confirm schema and seed integrity.
#>

$ErrorActionPreference = 'Stop'

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$WranglerConfig = Join-Path $RepoRoot 'infrastructure\wrangler\wrangler.toml'
$SeedFile = Join-Path $RepoRoot 'database\seeds\0001_dev_synthetic.sql'
$DbName = 'thuli-db-local'

Write-Host "1/4 Applying D1 migrations to $DbName (local)..." -ForegroundColor Cyan
pnpm --filter @thuli/api exec wrangler d1 migrations apply $DbName --config $WranglerConfig --local
if ($LASTEXITCODE -ne 0) { throw "D1 migrations failed with exit code $LASTEXITCODE" }

Write-Host "2/4 Executing synthetic dev seed ($SeedFile)..." -ForegroundColor Cyan
pnpm --filter @thuli/api exec wrangler d1 execute $DbName --config $WranglerConfig --local --file=$SeedFile
if ($LASTEXITCODE -ne 0) { throw "D1 seed failed with exit code $LASTEXITCODE" }

Write-Host "3/4 Running PRAGMA foreign_key_check..." -ForegroundColor Cyan
pnpm --filter @thuli/api exec wrangler d1 execute $DbName --config $WranglerConfig --local --command="PRAGMA foreign_keys = ON; PRAGMA foreign_key_check;"
if ($LASTEXITCODE -ne 0) { throw "D1 foreign_key_check failed with exit code $LASTEXITCODE" }

Write-Host "4/4 Verifying seeded counts..." -ForegroundColor Cyan
$VerifySql = "SELECT (SELECT COUNT(*) FROM products) AS products, (SELECT COUNT(*) FROM inventory) AS inventory, (SELECT COUNT(*) FROM shipping_zones) AS shipping_zones, (SELECT COUNT(*) FROM shipping_slabs) AS shipping_slabs, (SELECT COUNT(*) FROM admin_users) AS admin_users, (SELECT COUNT(*) FROM orders) AS orders;"
pnpm --filter @thuli/api exec wrangler d1 execute $DbName --config $WranglerConfig --local --command="$VerifySql"
if ($LASTEXITCODE -ne 0) { throw "D1 verification query failed with exit code $LASTEXITCODE" }

Write-Host "Local D1 migration, seed, and integrity verification completed." -ForegroundColor Green
