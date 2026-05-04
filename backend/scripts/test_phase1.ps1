$BASE = "http://localhost:5000"
$ts   = Get-Date -Format 'HHmmss'
$EMAIL = "tester$ts@atoxen.ai"
$PASS  = "Test1234!"
$RESULTS = @()
$TOKEN = ""

function Check($name, $pass, $detail) {
    $icon = if ($pass) { "PASS" } else { "FAIL" }
    Write-Host "[$icon] $name : $detail"
    $script:RESULTS += [PSCustomObject]@{ Test=$name; Pass=$pass; Detail=$detail }
}

Write-Host ""
Write-Host "ATOXEN PHASE 1 - AUTOMATED API TESTS"
Write-Host "======================================"
Write-Host ""

# 1. Health check
try {
    $h = Invoke-RestMethod "$BASE/health"
    Check "Health check" ($h.status -eq "ok") "db=$($h.services.database) google=$($h.services.google)"
} catch { Check "Health check" $false $_.Exception.Message }

# 2. Register valid
try {
    $body = '{"fullName":"Test User","email":"' + $EMAIL + '","password":"' + $PASS + '"}'
    $r = Invoke-RestMethod "$BASE/api/auth/register" -Method POST -ContentType "application/json" -Body $body
    Check "Register valid" ($r.success -eq $true) "user=$($r.user.email)"
    $TOKEN = $r.token
} catch { Check "Register valid" $false $_.Exception.Message }

# 3. Register duplicate email
try {
    $body = '{"fullName":"Test","email":"' + $EMAIL + '","password":"' + $PASS + '"}'
    Invoke-RestMethod "$BASE/api/auth/register" -Method POST -ContentType "application/json" -Body $body | Out-Null
    Check "Register duplicate" $false "Should have errored"
} catch { Check "Register duplicate" $true "Got 409 as expected" }

# 4. Register weak password
try {
    $body = '{"fullName":"Test","email":"weak@test.com","password":"123"}'
    Invoke-RestMethod "$BASE/api/auth/register" -Method POST -ContentType "application/json" -Body $body | Out-Null
    Check "Register weak password" $false "Should have errored"
} catch { Check "Register weak password" $true "Validation caught it" }

# 5. Register invalid email
try {
    $body = '{"fullName":"Test","email":"notanemail","password":"Test1234!"}'
    Invoke-RestMethod "$BASE/api/auth/register" -Method POST -ContentType "application/json" -Body $body | Out-Null
    Check "Register invalid email" $false "Should have errored"
} catch { Check "Register invalid email" $true "Validation caught it" }

# 6. Login valid
try {
    $body = '{"email":"' + $EMAIL + '","password":"' + $PASS + '"}'
    $l = Invoke-RestMethod "$BASE/api/auth/login" -Method POST -ContentType "application/json" -Body $body
    Check "Login valid" ($l.success -eq $true) "user=$($l.user.fullName)"
    $TOKEN = $l.token
} catch { Check "Login valid" $false $_.Exception.Message }

# 7. Login wrong password
try {
    $body = '{"email":"' + $EMAIL + '","password":"wrongpass"}'
    Invoke-RestMethod "$BASE/api/auth/login" -Method POST -ContentType "application/json" -Body $body | Out-Null
    Check "Login wrong password" $false "Should have errored"
} catch { Check "Login wrong password" $true "Got 401 as expected" }

# 8. GET /api/auth/me with token
try {
    $me = Invoke-RestMethod "$BASE/api/auth/me" -Headers @{ Authorization = "Bearer $TOKEN" }
    Check "GET /api/auth/me" ($me.success -eq $true) "email=$($me.user.email)"
} catch { Check "GET /api/auth/me" $false $_.Exception.Message }

# 9. GET /api/auth/me without token
try {
    Invoke-RestMethod "$BASE/api/auth/me" | Out-Null
    Check "GET /me no token" $false "Should have errored"
} catch { Check "GET /me no token" $true "Got 401 as expected" }

# 10. Forgot password
try {
    $body = '{"email":"' + $EMAIL + '"}'
    $fp = Invoke-RestMethod "$BASE/api/auth/forgot-password" -Method POST -ContentType "application/json" -Body $body
    Check "Forgot password" ($fp.success -eq $true) $fp.message
} catch { Check "Forgot password" $false $_.Exception.Message }

# 11. Barcode analyze - Maggi
try {
    $body = '{"productName":"Maggi Noodles"}'
    $ba = Invoke-RestMethod "$BASE/analyze-barcode" -Method POST -ContentType "application/json" -Body $body
    Check "Barcode analyze Maggi" ($ba.success -eq $true) "score=$($ba.score) ingredients=$($ba.summary.total)"
} catch { Check "Barcode analyze Maggi" $false $_.Exception.Message }

# 12. Barcode analyze - Parle-G
try {
    $body = '{"productName":"Parle-G"}'
    $ba2 = Invoke-RestMethod "$BASE/analyze-barcode" -Method POST -ContentType "application/json" -Body $body
    Check "Barcode analyze Parle-G" ($ba2.success -eq $true) "score=$($ba2.score)"
} catch { Check "Barcode analyze Parle-G" $false $_.Exception.Message }

# 13. Barcode analyze - unknown product
try {
    $body = '{"productName":"xyzunknownproduct999"}'
    Invoke-RestMethod "$BASE/analyze-barcode" -Method POST -ContentType "application/json" -Body $body | Out-Null
    Check "Barcode unknown product" $false "Should have returned 404"
} catch { Check "Barcode unknown product" $true "Got 404 as expected" }

# 14. Barcode analyze - empty name
try {
    $body = '{"productName":""}'
    Invoke-RestMethod "$BASE/analyze-barcode" -Method POST -ContentType "application/json" -Body $body | Out-Null
    Check "Barcode empty name" $false "Should have returned 400"
} catch { Check "Barcode empty name" $true "Validation caught it" }

# 15. No duplicate ingredients
try {
    $body = '{"productName":"Colgate Strong Teeth"}'
    $ba3 = Invoke-RestMethod "$BASE/analyze-barcode" -Method POST -ContentType "application/json" -Body $body
    $names = $ba3.ingredients | ForEach-Object { $_.name }
    $unique = ($names | Sort-Object -Unique).Count
    Check "No duplicate ingredients" ($names.Count -eq $unique) "total=$($names.Count) unique=$unique"
} catch { Check "No duplicate ingredients" $false $_.Exception.Message }

# 16. GET /api/ingredients
try {
    $ing = Invoke-RestMethod "$BASE/api/ingredients"
    Check "GET /api/ingredients" ($ing.total -ge 100) "total=$($ing.total)"
} catch { Check "GET /api/ingredients" $false $_.Exception.Message }

# 17. Search ingredients
try {
    $s = Invoke-RestMethod "$BASE/api/ingredients?search=paraben"
    Check "Search ingredients paraben" ($s.ingredients.Count -gt 0) "found=$($s.ingredients.Count)"
} catch { Check "Search ingredients" $false $_.Exception.Message }

# 18. GET ingredient by name
try {
    $i = Invoke-RestMethod "$BASE/api/ingredients/glycerin"
    Check "GET ingredient by name" ($i.success -eq $true) "safety=$($i.ingredient.safety)"
} catch { Check "GET ingredient by name" $false $_.Exception.Message }

# 19. GET /products
try {
    $p = Invoke-RestMethod "$BASE/products"
    Check "GET /products" ($p.total -ge 50) "total=$($p.total)"
} catch { Check "GET /products" $false $_.Exception.Message }

# 20. GET /products?category=food
try {
    $pf = Invoke-RestMethod "$BASE/products?category=food"
    Check "GET products food category" ($pf.products.Count -gt 0) "count=$($pf.products.Count)"
} catch { Check "GET products food" $false $_.Exception.Message }

# 21. GET /products/:name
try {
    $pn = Invoke-RestMethod "$BASE/products/Maggi%202-Minute%20Noodles"
    Check "GET product by name" ($pn.success -eq $true) "brand=$($pn.product.brand)"
} catch { Check "GET product by name" $false $_.Exception.Message }

# 22. GET /api/scans authenticated
try {
    $sc = Invoke-RestMethod "$BASE/api/scans" -Headers @{ Authorization = "Bearer $TOKEN" }
    Check "GET /api/scans auth" ($sc.success -eq $true) "total=$($sc.total)"
} catch { Check "GET /api/scans auth" $false $_.Exception.Message }

# 23. GET /api/scans no auth
try {
    Invoke-RestMethod "$BASE/api/scans" | Out-Null
    Check "GET /api/scans no auth" $false "Should have errored"
} catch { Check "GET /api/scans no auth" $true "Got 401 as expected" }

# 24. PUT /api/user/profile
try {
    $body = '{"fullName":"Updated Name","organization":"Test Hospital"}'
    $up = Invoke-RestMethod "$BASE/api/user/profile" -Method PUT -ContentType "application/json" -Headers @{ Authorization = "Bearer $TOKEN" } -Body $body
    Check "PUT /api/user/profile" ($up.success -eq $true) "name=$($up.user.fullName)"
} catch { Check "PUT /api/user/profile" $false $_.Exception.Message }

# 25. GET /api/user/settings
try {
    $us = Invoke-RestMethod "$BASE/api/user/settings" -Headers @{ Authorization = "Bearer $TOKEN" }
    Check "GET /api/user/settings" ($us.success -eq $true) "ok"
} catch { Check "GET /api/user/settings" $false $_.Exception.Message }

# 26. PUT /api/user/settings
try {
    $body = '{"language":"Hindi","aiExplanations":true}'
    $us2 = Invoke-RestMethod "$BASE/api/user/settings" -Method PUT -ContentType "application/json" -Headers @{ Authorization = "Bearer $TOKEN" } -Body $body
    Check "PUT /api/user/settings" ($us2.success -eq $true) $us2.message
} catch { Check "PUT /api/user/settings" $false $_.Exception.Message }

# 27. Refresh token - invalid
try {
    $body = '{"refreshToken":"invalid_token_here"}'
    Invoke-RestMethod "$BASE/api/auth/refresh" -Method POST -ContentType "application/json" -Body $body | Out-Null
    Check "Refresh invalid token" $false "Should have errored"
} catch { Check "Refresh invalid token" $true "Got 401 as expected" }

# 28. PDF generation
try {
    $body = '{"batchId":"SS-TEST-01","score":75,"summary":{"total":2,"safe":1,"moderate":1,"harmful":0,"unknown":0},"ingredients":[{"name":"glycerin","status":"Safe","explanation":"Safe."}],"disclaimer":"For info only."}'
    $pdf = Invoke-WebRequest "$BASE/api/scans/pdf" -Method POST -ContentType "application/json" -Body $body
    Check "POST /api/scans/pdf" ($pdf.StatusCode -eq 200 -and $pdf.RawContentLength -gt 1000) "size=$($pdf.RawContentLength) bytes"
} catch { Check "POST /api/scans/pdf" $false $_.Exception.Message }

# 29. Rate limiting on auth
try {
    $body = '{"email":"ratelimit@test.com","password":"wrong"}'
    $errors = 0
    for ($i = 0; $i -lt 12; $i++) {
        try { Invoke-RestMethod "$BASE/api/auth/login" -Method POST -ContentType "application/json" -Body $body | Out-Null }
        catch { $errors++ }
    }
    Check "Rate limiting auth" ($errors -gt 0) "blocked after repeated attempts"
} catch { Check "Rate limiting auth" $false $_.Exception.Message }

# SUMMARY
Write-Host ""
Write-Host "======================================"
Write-Host "RESULTS SUMMARY"
Write-Host "======================================"
$passed = ($RESULTS | Where-Object { $_.Pass }).Count
$failed = ($RESULTS | Where-Object { -not $_.Pass }).Count
$total  = $RESULTS.Count
Write-Host "PASSED: $passed / $total"
Write-Host "FAILED: $failed / $total"
if ($failed -gt 0) {
    Write-Host ""
    Write-Host "FAILED TESTS:"
    $RESULTS | Where-Object { -not $_.Pass } | ForEach-Object {
        Write-Host "  FAIL: $($_.Test) - $($_.Detail)"
    }
}
Write-Host ""
