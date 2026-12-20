import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const script = fs.readFileSync(new URL('../public/install-preview.sh', import.meta.url), 'utf8');
const configure = script.match(/^configure_unified_entry_version\(\) \{\n[\s\S]*?^\}/m)[0];

test('HTTPS port is opt-in and requires a distinct port on unified entry', () => {
  for (const [port, unified, expected] of [
    ['', '0', 0], ['', '1', 0], ['19443', '1', 0], ['19443', '0', 1],
    ['18080', '1', 1], ['0', '1', 1], ['65536', '1', 1], ['invalid', '1', 1],
  ]) {
    const result = spawnSync('bash', ['-c', `_ver_lt() { return 1; }
      ${configure}
      configure_unified_entry_version`], {
      env: { AGENTTEAMS_PORT_GATEWAY: '18080', AGENTTEAMS_UNIFIED_ENTRY: unified, AGENTTEAMS_PORT_HTTPS: port },
    });
    assert.equal(result.status, expected, port);
  }
});

const hasPowerShell = spawnSync('pwsh', ['-NoProfile', '-Command', 'exit 0']).status === 0;

test('Windows unified HTTPS survives upgrades and follows the HTTP bind scope', { skip: !hasPowerShell }, () => {
  const ps = fs.readFileSync(new URL('../public/install.ps1', import.meta.url), 'utf8');
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'
    $source=[Console]::In.ReadToEnd()
    $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput($source,[ref]$tokens,[ref]$errors)
    if ($errors.Count) { throw ($errors | Out-String) }
    foreach ($name in 'Initialize-UnifiedEntry','New-EnvFile','Load-UpgradeConfig','Write-Error') {
        $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq $name}, $true)
        Invoke-Expression $fn.Extent.Text
    }
    function Write-Log {}
    function Get-Msg { return '{0}' }
    $script:AGENTTEAMS_VERSION='v1.3.0'
    $script:AGENTTEAMS_ENV_FILE=[IO.Path]::GetTempFileName()
    $script:InstallEnvKeys=@{}
    $start=$source.IndexOf('        $ctrlArgs += @("-p", "')
    $bindings=$source.Substring($start)
    $bindings=$bindings.Substring(0,$bindings.IndexOf('        $ctrlArgs += @("--restart"'))
    $prefix=[regex]::Match($source,'(?m)^    \\$portPrefix = .+$').Value
    function Check-Ports($scope,$expected) {
        $config.LOCAL_ONLY=$scope
        $ctrlArgs=@()
        Invoke-Expression $prefix
        Invoke-Expression $bindings
        if (($ctrlArgs -join ' ') -ne $expected) { throw "Unexpected Docker arguments: $ctrlArgs" }
    }
    try {
        $script:config=@{PORT_GATEWAY='18080'}
        Initialize-UnifiedEntry
        Check-Ports '1' '-p 127.0.0.1:18080:8080'
        $env:AGENTTEAMS_PORT_HTTPS='8443'
        Initialize-UnifiedEntry
        Check-Ports '0' '-p 18080:8080 -e AGENTTEAMS_PORT_HTTPS=8443 -p 8443:19443'
        New-EnvFile $config $script:AGENTTEAMS_ENV_FILE
        $script:AGENTTEAMS_UPGRADE=$true
        $script:config=@{}
        Remove-Item Env:AGENTTEAMS_PORT_HTTPS
        Load-UpgradeConfig
        Initialize-UnifiedEntry
        Check-Ports '1' '-p 127.0.0.1:18080:8080 -e AGENTTEAMS_PORT_HTTPS=8443 -p 127.0.0.1:8443:19443'
        $script:InstallEnvKeys.AGENTTEAMS_PORT_HTTPS=$true
        $env:AGENTTEAMS_PORT_HTTPS='443'
        Load-UpgradeConfig
        Initialize-UnifiedEntry
        Check-Ports '0' '-p 18080:8080 -e AGENTTEAMS_PORT_HTTPS=443 -p 443:19443'
        foreach ($case in @(@('18080','1'),@('0','1'),@('65536','1'),@('8443:80','1'),@('8443','0'))) {
            $env:AGENTTEAMS_PORT_HTTPS=$case[0]
            $env:AGENTTEAMS_UNIFIED_ENTRY=$case[1]
            try { Initialize-UnifiedEntry; throw 'Invalid HTTPS port accepted' }
            catch { if ($_.Exception.Message -notlike 'AGENTTEAMS_PORT_HTTPS*') { throw } }
        }
    } finally { Remove-Item -LiteralPath $script:AGENTTEAMS_ENV_FILE }
  `], { input: ps, encoding: 'utf8', env: Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('AGENTTEAMS_'))) });
  assert.equal(result.status, 0, result.stderr);
});
