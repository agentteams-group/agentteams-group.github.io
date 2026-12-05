import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { prepareCoreInstaller, sha256 } from '../scripts/update-installer.mjs';
const source = fs.readFileSync(new URL('../public/agentteams-install.ps1', import.meta.url), 'utf8');
const metadata = JSON.parse(fs.readFileSync(new URL('../installer-release.json', import.meta.url)));
const hasPowerShell = spawnSync('pwsh', ['-NoProfile', '-Command', 'exit 0']).status === 0;

test('Windows installer is pinned, independently downloadable and checksum protected', () => {
  assert.equal(sha256(source), metadata.powershell.sha256);
  assert.ok(source.includes(`$script:AGENTTEAMS_KNOWN_STABLE_VERSION = "${metadata.version}"`));
  assert.match(source, /^\$script:AGENTTEAMS_VERSION = if \(\$env:AGENTTEAMS_VERSION\) \{ \$env:AGENTTEAMS_VERSION \} else \{ \$script:AGENTTEAMS_KNOWN_STABLE_VERSION \}$/m);
  assert.doesNotMatch(source, /DownloadString|raw\.githubusercontent\.com/);
});

function resolvedImages(installer, overrides = {}) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('AGENTTEAMS_')));
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'
    $source=[Console]::In.ReadToEnd(); $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput($source,[ref]$tokens,[ref]$errors)
    if($errors.Count){throw ($errors | Out-String)}
    $start=$source.IndexOf('$script:InstallEnvKeys =')
    $end=$source.IndexOf('# ANSI escape character')
    if($start -lt 0 -or $end -le $start){throw 'Missing configuration block'}
    Invoke-Expression $source.Substring($start,$end-$start)
    $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Test-DeepSeekHarnessAvailable'},$true)
    Invoke-Expression $fn.Extent.Text
    $start=$source.IndexOf('    # Set image names')
    $end=$source.IndexOf('    # Resolve embedded controller image', $start)
    if($start -lt 0 -or $end -le $start){throw 'Missing image resolution block'}
    $script:AGENTTEAMS_REGISTRY='example.invalid'
    Invoke-Expression $source.Substring($start,$end-$start)
    $values=@{version=$script:AGENTTEAMS_VERSION}
    foreach($name in @('WORKER_IMAGE','QWENPAW_WORKER_IMAGE','HERMES_WORKER_IMAGE','DEEPSEEK_HARNESS_WORKER_IMAGE','OPENHUMAN_WORKER_IMAGE','CODEX_WORKER_IMAGE','MANAGER_IMAGE','MANAGER_QWENPAW_IMAGE','CLAUDECODE_WORKER_IMAGE')) {
      $values[$name]=(Get-Variable -Scope Script -Name $name).Value
    }
    $values | ConvertTo-Json -Compress
  `], { input: installer, encoding: 'utf8', env: { ...env, ...overrides } });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('PowerShell resolves six Harness defaults after promotion or an explicit Core selection', { skip: !hasPowerShell }, () => {
  const promoted = prepareCoreInstaller(source, 'ps1', metadata.version, 'v9.8.7');
  const names = { WORKER_IMAGE: 'openclaw', QWENPAW_WORKER_IMAGE: 'qwenpaw', HERMES_WORKER_IMAGE: 'hermes', DEEPSEEK_HARNESS_WORKER_IMAGE: 'deepseek', OPENHUMAN_WORKER_IMAGE: 'openhuman', CODEX_WORKER_IMAGE: 'codex' };
  for (const [installer, overrides, version] of [[source, {}, metadata.version], [promoted, {}, 'v9.8.7'], [source, { AGENTTEAMS_VERSION: 'v9.8.7' }, 'v9.8.7']]) {
    const images = resolvedImages(installer, overrides);
    assert.equal(images.version, version);
    for (const [name, runtime] of Object.entries(names)) assert.equal(images[name], `example.invalid/agentteams/agentteams-harness-${runtime}:${runtime === 'openclaw' ? 'v1.2.8' : version}`);
    assert.equal(images.MANAGER_IMAGE, images.WORKER_IMAGE);
    assert.equal(images.MANAGER_QWENPAW_IMAGE, images.QWENPAW_WORKER_IMAGE);
  }
});

test('PowerShell wires the published Claude Code image while retaining overrides', { skip: !hasPowerShell }, () => {
  assert.equal(resolvedImages(source, { AGENTTEAMS_VERSION: 'v1.2.8' }).CLAUDECODE_WORKER_IMAGE, '');
  assert.equal(resolvedImages(source, { AGENTTEAMS_VERSION: 'v1.2.9' }).CLAUDECODE_WORKER_IMAGE,
    'example.invalid/agentteams/agentteams-harness-claudecode:v1.2.9');
  assert.equal(resolvedImages(source, { AGENTTEAMS_VERSION: 'v1.2.9', AGENTTEAMS_INSTALL_CLAUDECODE_WORKER_IMAGE: 'custom.invalid/claude:pinned' }).CLAUDECODE_WORKER_IMAGE,
    'custom.invalid/claude:pinned');
});

test('PowerShell promotion preserves historical defaults and explicit runtime or image overrides', { skip: !hasPowerShell }, () => {
  const promoted = prepareCoreInstaller(source, 'ps1', metadata.version, 'v9.8.7');
  const legacy = resolvedImages(promoted, { AGENTTEAMS_VERSION: 'v1.2.6' });
  assert.equal(legacy.WORKER_IMAGE, 'example.invalid/agentteams/agentteams-worker:v1.2.6');
  assert.equal(legacy.DEEPSEEK_HARNESS_WORKER_IMAGE, 'example.invalid/agentteams/agentteams-deepseek-harness-worker:v0.1.1');
  assert.equal(legacy.CODEX_WORKER_IMAGE, 'example.invalid/agentteams/agentteams-harness-codex:v0.1.0');
  const versions = resolvedImages(promoted, { AGENTTEAMS_DEEPSEEK_HARNESS_WORKER_VERSION: 'v1.2.4', AGENTTEAMS_CODEX_WORKER_VERSION: 'v1.2.5' });
  assert.equal(versions.DEEPSEEK_HARNESS_WORKER_IMAGE, 'example.invalid/agentteams/agentteams-harness-deepseek:v1.2.4');
  assert.equal(versions.CODEX_WORKER_IMAGE, 'example.invalid/agentteams/agentteams-harness-codex:v1.2.5');
  const names = ['WORKER_IMAGE', 'QWENPAW_WORKER_IMAGE', 'HERMES_WORKER_IMAGE', 'DEEPSEEK_HARNESS_WORKER_IMAGE', 'OPENHUMAN_WORKER_IMAGE', 'CODEX_WORKER_IMAGE', 'MANAGER_IMAGE', 'MANAGER_QWENPAW_IMAGE', 'CLAUDECODE_WORKER_IMAGE'];
  const overrides = Object.fromEntries(names.map((name) => [`AGENTTEAMS_INSTALL_${name}`, `custom.invalid/${name}:pinned`]));
  const images = resolvedImages(promoted, overrides);
  for (const name of names) assert.equal(images[name], overrides[`AGENTTEAMS_INSTALL_${name}`]);
});

test('PowerShell parses and refuses fallback when a pinned image pull fails', { skip: !hasPowerShell }, () => {
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    if($errors.Count){throw 'Invalid PowerShell syntax'}
    $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Resolve-EmbeddedImage'},$true)
    Invoke-Expression $fn.Extent.Text
    $script:AGENTTEAMS_VERSION='${metadata.version}'; $script:AGENTTEAMS_REGISTRY='example.invalid'
    $env:AGENTTEAMS_INSTALL_EMBEDDED_IMAGE=''
    function Write-Log { param($message) }
    function Get-Msg { param($key) return '{0}' }
    function docker { if($args -contains 'example.invalid/agentteams/agentteams-embedded:latest'){throw 'Unexpected latest pull'}; $global:LASTEXITCODE=1 }
    try { Resolve-EmbeddedImage; throw 'Expected failure' } catch {
      if($_.Exception.Message -notlike '*Refusing fallback to latest*'){throw}
    }
    'PASS'
  `], { input: source, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /PASS/);
});

for (const language of ['zh', 'en']) {
  test(`missing engine prints ${language} hints and wait progress before becoming ready`, { skip: !hasPowerShell }, () => {
    const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
      $tokens=$null; $errors=$null
      $source=[Console]::In.ReadToEnd()
      $ast=[System.Management.Automation.Language.Parser]::ParseInput($source,[ref]$tokens,[ref]$errors)
      $start=$source.IndexOf('$script:Messages =')
      $end=$source.IndexOf('function Get-Msg', $start)
      Invoke-Expression $source.Substring($start,$end-$start)
      $messageFunction=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Get-Msg'},$true)
      Invoke-Expression $messageFunction.Extent.Text
      $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Ensure-ContainerRuntime'},$true)
      Invoke-Expression $fn.Extent.Text
      $script:AGENTTEAMS_NON_INTERACTIVE=$false; $script:AGENTTEAMS_LANGUAGE='${language}'; $script:checks=0
      function Test-DockerRunning { $script:checks++; return $script:checks -ge 3 }
      function Get-Command { param($Name,$ErrorAction) return $null }
      function Test-Path { param($Path) return $false }
      function Start-Process { param($FilePath) }
      function Start-Sleep { param($Seconds) }
      function Write-Log { param($Message) Write-Output $Message }
      Ensure-ContainerRuntime
    `], { input: source, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, language === 'zh' ? /请安装并打开 Docker Desktop/ : /Install Docker Desktop/);
    assert.match(result.stdout, language === 'zh' ? /WSL 2 或重启/ : /WSL 2 or a restart/);
    assert.match(result.stdout, language === 'zh' ? /Ctrl\+C 取消/ : /Ctrl\+C to cancel/);
    assert.match(result.stdout, language === 'zh' ? /等待 Docker\/Podman 就绪/ : /Still waiting for Docker\/Podman/);
  });
}

test('PowerShell writes container diagnostics while the transcript file is locked', { skip: !hasPowerShell }, () => {
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'; $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Invoke-DockerLogged'},$true)
    Invoke-Expression $fn.Extent.Text
    $script:AGENTTEAMS_LOG_FILE=[IO.Path]::GetTempFileName()
    $locked=[IO.File]::Open($script:AGENTTEAMS_LOG_FILE,'Open','ReadWrite','None')
    try {
      function docker { 'pull detail'; $global:LASTEXITCODE=0 }
      Invoke-DockerLogged -DockerArgs @('pull','test-image')
      if($LASTEXITCODE -ne 0 -or (Get-Content "$script:AGENTTEAMS_LOG_FILE.details" -Raw) -notmatch 'pull detail'){throw 'Missing command diagnostics'}
    } finally {
      $locked.Dispose()
      Remove-Item $script:AGENTTEAMS_LOG_FILE,"$script:AGENTTEAMS_LOG_FILE.details" -ErrorAction SilentlyContinue
    }
  `], { input: source, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

test('PowerShell prepares local Podman machines and respects remote connections', {skip: !hasPowerShell}, () => {
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'; $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Start-InstallerPodmanMachine'},$true)
    Invoke-Expression $fn.Extent.Text
    $env:CONTAINER_HOST=$null; $env:CONTAINER_CONNECTION=$null
    $connections='[]'; $machines='[]'
    function podman {
      $global:LASTEXITCODE=0
      switch($args -join ' ') {
        'system connection list --format json' {return $connections}
        'machine list --format json' {return $machines}
        default {$script:actions+=($args -join ' ')}
      }
    }
    function Verify($expected) {
      $script:actions=@(); Start-InstallerPodmanMachine
      if(($script:actions -join ';') -ne $expected){throw "Expected [$expected], got [$script:actions]"}
    }
    Verify 'machine init --now'
    $connections='[{"Name":"custom-root","IsMachine":true,"Default":true}]'
    $machines='[{"Name":"custom","Running":false,"Starting":false}]'
    Verify 'machine start custom'
    $machines='[{"Name":"custom","Running":false,"Starting":true}]'; Verify ''
    $machines='[{"Name":"custom","Running":true}]'; Verify ''
    $connections='[{"Name":"remote","IsMachine":false,"Default":true}]'; Verify ''
    $connections='[]'; Verify ''
    $machines='[]'; $env:CONTAINER_HOST='ssh://example.invalid'; Verify ''
  `], {input: source, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
});
