$ErrorActionPreference = "Stop"
$apiBase = "http://localhost:5000/api"

function RunProfile($name, $email, $matches) {
    Write-Host "`n==============================================="
    Write-Host " Testing Profile: $name "
    Write-Host "==============================================="

    # Register user
    $regBody = @{ name=$name; email=$email; password="test123!" } | ConvertTo-Json -Depth 5
    $reg = Invoke-RestMethod -Uri "$apiBase/auth/register" -Method POST -ContentType "application/json" -Body $regBody
    $token = $reg.token
    $headers = @{ Authorization="Bearer $token" }

    # Save matches
    foreach ($m in $matches) {
        $mBody = $m | ConvertTo-Json -Depth 5
        $res = Invoke-RestMethod -Uri "$apiBase/match/real" -Method POST -ContentType "application/json" -Headers $headers -Body $mBody
    }

    # Get AI Scout Report
    Write-Host "--- AI SCOUT REPORT ---"
    try {
        $req = [System.Net.HttpWebRequest]::Create("$apiBase/ai-scout")
        $req.Method = "POST"
        $req.ContentType = "application/json"
        $req.Headers.Add("Authorization", "Bearer $token")
        
        $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes("{}")
        $req.ContentLength = $bodyBytes.Length
        $reqStream = $req.GetRequestStream()
        $reqStream.Write($bodyBytes, 0, $bodyBytes.Length)
        $reqStream.Close()
        
        $resp = $req.GetResponse()
        $stream = $resp.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        
        $fullText = ""
        while ($true) {
            $line = $reader.ReadLine()
            if ($line -eq $null) { break }
            if ($line.StartsWith("data: ")) {
                $jsonStr = $line.Substring(6)
                $data = $jsonStr | ConvertFrom-Json
                if ($data.text) { $fullText += $data.text }
                if ($data.done) { break }
            }
        }
        $reader.Close()
        $resp.Close()

        Write-Host $fullText
    } catch {
        Write-Host "Error getting report: $_" -ForegroundColor Red
    }
}

# Profile 1: High Average, Slow Strike Rate (Anchor), mostly Not Out
$p1Matches = @()
for ($i=0; $i -lt 6; $i++) {
    $p1Matches += @{
        matchDate="2026-06-07"; matchType="League"; teamSituation="Stable";
        totalRuns=50; ballsFaced=60; dismissalType="Not Out"
    }
}
RunProfile -name "Rahul Dravid Clone" -email "rahul@test.com" -matches $p1Matches

# Profile 2: Aggressive, Low Avg, High SR, Caught frequently
$p2Matches = @()
for ($i=0; $i -lt 5; $i++) {
    $p2Matches += @{
        matchDate="2026-06-07"; matchType="Tournament"; teamSituation="Stable";
        totalRuns=35; ballsFaced=18; dismissalType="Caught"
    }
}
RunProfile -name "Sehwag Clone" -email "viru@test.com" -matches $p2Matches

# Profile 3: Collapse player (Pressure performer)
$p3Matches = @(
    @{ matchDate="2026-06-07"; matchType="League"; teamSituation="Stable"; totalRuns=10; ballsFaced=15; dismissalType="Bowled" },
    @{ matchDate="2026-06-07"; matchType="League"; teamSituation="Stable"; totalRuns=12; ballsFaced=18; dismissalType="Bowled" },
    @{ matchDate="2026-06-07"; matchType="Final"; teamSituation="Collapse"; totalRuns=85; ballsFaced=45; dismissalType="Caught" },
    @{ matchDate="2026-06-07"; matchType="Final"; teamSituation="Collapse"; totalRuns=70; ballsFaced=40; dismissalType="Caught" }
)
RunProfile -name "Crisis Man" -email "crisis@test.com" -matches $p3Matches

