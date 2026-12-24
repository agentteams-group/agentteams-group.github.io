import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const source = fs.readFileSync(new URL('../public/install.sh', import.meta.url), 'utf8');
const powershell = fs.readFileSync(new URL('../public/install.ps1', import.meta.url), 'utf8');
function fn(name) {
  const match = source.match(new RegExp(`^${name}\\(\\) \\{\\n[\\s\\S]*?^\\}`, 'm'));
  assert.ok(match, `Missing function: ${name}`);
  return match[0];
}
function bash(code, env = {}) {
  return spawnSync('bash', ['-c', `set -e\n${code}`], { encoding: 'utf8', env: { PATH: '/usr/bin:/bin', HOME: '/nonexistent', ...env } });
}

for (const [status, exitCode] of [['401', 0], ['000', 28]]) {
  test(`Bash model probe continues without confirmation after HTTP ${status}`, () => {
    const result = bash(`
      log() { :; }; msg() { printf '%s' "$1"; }
      read() { exit 91; }
      curl() { printf '${status}'; return ${exitCode}; }
      AGENTTEAMS_NON_INTERACTIVE=0
      ${fn('test_llm_connectivity')}
      test_llm_connectivity https://unreachable.invalid/v1 invalid model
      echo START_SERVICES
    `);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /START_SERVICES/);
  });
}

test('resource names stay stable across repeat resolution and isolate every Docker resource', () => {
  const result = bash(`
    ${fn('resolve_resource_names')}
    resolve_resource_names
    resolve_resource_names
    printf '%s\\n' "$MANAGER_CONTAINER" "$CONTROLLER_CONTAINER" "$DASHBOARD_CONTAINER" "$WORKER_CONTAINER_PREFIX" "$DOCKER_NETWORK" "$DEFAULT_DATA_VOLUME" "$DASHBOARD_VOLUME" "$AGENTTEAMS_ENV_FILE"
  `, { AGENTTEAMS_RESOURCE_PREFIX: 'smoke-' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.trim().split('\n'), ['smoke-manager', 'smoke-controller', 'smoke-dashboard', 'smoke-worker-', 'smoke-net', 'smoke-data', 'smoke-dashboard-data', '/nonexistent/smoke-manager.env']);
});

test('reruns recover the saved prefix and reject a conflicting instance before touching Docker', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-prefix-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const envFile = path.join(directory, 'manager.env');
  fs.writeFileSync(envFile, 'AGENTTEAMS_RESOURCE_PREFIX=saved-\n');
  const code = `${fn('resolve_resource_names')}\nresolve_resource_names\necho "$CONTROLLER_CONTAINER"`;
  const restored = bash(code, { AGENTTEAMS_ENV_FILE: envFile });
  assert.equal(restored.status, 0, restored.stderr);
  assert.equal(restored.stdout.trim(), 'saved-controller');
  const conflict = bash(code, { AGENTTEAMS_ENV_FILE: envFile, AGENTTEAMS_RESOURCE_PREFIX: 'different-' });
  assert.notEqual(conflict.status, 0);
  assert.match(conflict.stderr, /Resource prefix does not match/);
  assert.equal(conflict.stdout, '');
});

test('Manager health must be true; an unhealthy process cannot pass startup verification', () => {
  const result = bash(`
    log() { :; }; msg() { printf '%s' "$1"; }; die() { exit 70; }; sleep() { :; }
    mock_docker() { echo '{"ok":false}'; }
    DOCKER_CMD=mock_docker
    AGENTTEAMS_MANAGER_RUNTIME=openclaw
    AGENTTEAMS_READY_TIMEOUT=1
    ${fn('wait_manager_ready')}
    wait_manager_ready smoke-manager
    echo SHOULD_NOT_SUCCEED
  `);
  assert.equal(result.status, 70, result.stderr);
  assert.doesNotMatch(result.stdout, /SHOULD_NOT_SUCCEED/);
});

test('Dashboard creates, mounts and initializes the same isolated volume', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-volume-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const trace = path.join(directory, 'docker.log');
  const envFile = path.join(directory, 'manager.env');
  fs.writeFileSync(envFile, '');
  const result = bash(`
    ${fn('resolve_resource_names')}
    resolve_resource_names
    log() { :; }; msg() { :; }; curl() { return 0; }
    mock_docker() {
      printf 'DOCKER:%s\\n' "$*" >> "$TRACE_FILE"
      case "$1 $2" in
        'volume inspect') return 1 ;;
        'container inspect') echo sha256:controller ;;
      esac
    }
    DOCKER_CMD=mock_docker
    AGENTTEAMS_USE_EMBEDDED=1
    AGENTTEAMS_DASHBOARD=1
    AGENTTEAMS_REGISTRY=example.invalid
    ${fn('run_logged')}
    ${fn('pull_image_live')}
    ${fn('ensure_named_volume')}
    ${fn('run_dashboard_volume_command')}
    ${fn('prepare_unified_entry')}
    ${fn('verify_unified_entry')}
    ${fn('_start_dashboard')}
    _start_dashboard
  `, { AGENTTEAMS_RESOURCE_PREFIX: 'smoke-', TRACE_FILE: trace, AGENTTEAMS_ENV_FILE: envFile, AGENTTEAMS_LOG_FILE: path.join(directory, 'install.log'), AGENTTEAMS_AI_GATEWAY_ADMIN_ALLOWED_HOSTS: 'trusted.example' });
  assert.equal(result.status, 0, result.stderr);
  const operations = fs.readFileSync(trace, 'utf8');
  assert.match(operations, /volume create smoke-dashboard-data/);
  assert.match(operations, /smoke-dashboard-data:\/dest/);
  assert.match(operations, /smoke-dashboard-data:\/data\/agentteams-dashboard/);
  assert.match(operations, /--network smoke-net/);
  assert.match(operations, /AGENTTEAMS_AI_GATEWAY_ADMIN_ALLOWED_HOSTS=trusted\.example,smoke-controller/);
  assert.doesNotMatch(operations, /(?:volume create | -v )agentteams-dashboard-data/);
});

test('PowerShell model failures never prompt or abort startup', () => {
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'
    $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    if($errors.Count){throw ($errors | Out-String)}
    $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Test-LlmConnectivity'},$true)
    Invoke-Expression $fn.Extent.Text
    function Write-Log { param($Message) }
    function Get-Msg { param($Key) return $Key }
    function Invoke-WebRequest { throw 'Connection timed out' }
    function Read-Host { throw 'Unexpected confirmation' }
    function Exit-Script { throw 'Unexpected exit' }
    $script:AGENTTEAMS_NON_INTERACTIVE=$false
    Test-LlmConnectivity -BaseUrl https://unreachable.invalid/v1 -ApiKey invalid -Model model
    'START_SERVICES'
  `], { input: powershell, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /START_SERVICES/);
});

test('PowerShell resolves and reloads the same isolated resource names', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-ps-prefix-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const envFile = path.join(directory, 'manager.env');
  fs.writeFileSync(envFile, 'AGENTTEAMS_RESOURCE_PREFIX=saved-\n');
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'
    $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Initialize-ResourceNames'},$true)
    if(-not $fn){throw 'Missing resource resolver'}
    Invoke-Expression $fn.Extent.Text
    Initialize-ResourceNames
    Initialize-ResourceNames
    @($script:CONTROLLER_CONTAINER,$script:MANAGER_CONTAINER,$script:DASHBOARD_CONTAINER,$script:DOCKER_NETWORK,$script:DEFAULT_DATA_VOLUME,$script:DASHBOARD_VOLUME) | ConvertTo-Json -Compress
    $env:AGENTTEAMS_RESOURCE_PREFIX='different-'
    try { Initialize-ResourceNames; throw 'Expected prefix conflict' } catch {
      if($_.Exception.Message -notlike 'Resource prefix does not match*'){throw}
    }
    exit 0
  `], { input: powershell, encoding: 'utf8', env: { ...process.env, AGENTTEAMS_RESOURCE_PREFIX: '', AGENTTEAMS_ENV_FILE: envFile } });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout.trim()), ['saved-controller', 'saved-manager', 'saved-dashboard', 'saved-net', 'saved-data', 'saved-dashboard-data']);
});

test('PowerShell Dashboard passes resolved names and volume paths to Docker', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-ps-dashboard-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const trace = path.join(directory, 'docker.log');
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'
    $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    foreach($name in @('Initialize-ResourceNames','Get-DashboardBrowserUrl','Get-UnifiedEntryUrl','Wait-UnifiedEntry','Start-AgentTeamsDashboard','Invoke-DockerLogged')) {
      $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq $name},$true)
      Invoke-Expression $fn.Extent.Text
    }
    Initialize-ResourceNames
    function docker { Add-Content -LiteralPath $env:TRACE_FILE -Value ($args -join ' '); $global:LASTEXITCODE=0 }
    function Invoke-WebRequest { return @{StatusCode=200} }
    function Write-Log { param($Message) }
    function Get-Msg { param($Key) return $Key }
    $script:AGENTTEAMS_USE_EMBEDDED='1'
    $script:AGENTTEAMS_NON_INTERACTIVE=$true
    $script:AGENTTEAMS_LOG_FILE=$env:TRACE_FILE+'.details'
    $script:config=@{ADMIN_USER='admin';MINIO_USER='test';MINIO_PASSWORD='test'}
    Start-AgentTeamsDashboard
  `], { input: powershell, encoding: 'utf8', env: { ...process.env, TRACE_FILE: trace, AGENTTEAMS_RESOURCE_PREFIX: 'smoke-', AGENTTEAMS_ENV_FILE: path.join(directory, 'manager.env'), AGENTTEAMS_AUTH_TOKEN: 'test' } });
  assert.equal(result.status, 0, result.stderr);
  const operations = fs.readFileSync(trace, 'utf8');
  assert.match(operations, /--name smoke-dashboard/);
  assert.match(operations, /--network smoke-net/);
  assert.match(operations, /smoke-dashboard-data:\/data\/agentteams-dashboard/);
  assert.match(operations, /AGENTTEAMS_CONTROLLER_URL=http:\/\/smoke-controller:8090/);
  assert.doesNotMatch(operations, /\$script:/);
});

for (const [scenario, containers, volumes, reply, nonInteractive, expected] of [
  ['confirmed stale config', 'other-controller', '', 'fresh', false, 0],
  ['declined stale config', '', '', '', false, 0],
  ['non-interactive stale config', '', '', 'fresh', true, 70],
  ['retained data volume', '', 'old-data', 'fresh', false, 0],
  ['retained default volume', '', 'smoke-data', 'fresh', false, 70],
  ['retained dashboard volume', '', 'smoke-dashboard-data', 'fresh', false, 70],
  ['retained controller', 'smoke-controller', '', 'fresh', false, 70],
  ['retained worker', 'smoke-worker-developer', '', 'fresh', false, 70],
  ['unreachable container engine', '', '<error>', 'fresh', false, 70],
]) {
  for (const shell of ['Bash', 'PowerShell']) {
    test(`${shell} handles ${scenario} without losing the saved config`, (t) => {
      const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-stale-env-'));
      t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
      const file = path.join(directory, 'manager.env');
      const original = `AGENTTEAMS_DATA_DIR=old-data\r\nAGENTTEAMS_WORKSPACE_DIR=${path.join(directory, 'old-workspace')}\r\nAGENTTEAMS_ADMIN_PASSWORD=fixture\r\n`;
      fs.writeFileSync(file, original, { mode: 0o600 });
      const workspace = path.join(directory, 'old-workspace');
      fs.mkdirSync(workspace);
      const state = path.join(workspace, 'existing.txt');
      fs.writeFileSync(state, 'previous workspace');

      const env = { FILE: file, CONTAINERS: containers, VOLUMES: volumes, REPLY: reply, NON_INTERACTIVE: nonInteractive ? '1' : '0' };
      const result = shell === 'Bash' ? bash(`
        ${fn('prepare_stale_config')}
        log(){ :; }; msg(){ printf '%s\\n' "$@"; }; die(){ echo "$1" >&2; exit 70; }
        read(){
          if [ "$2" = -p ]; then printf -v "${'$'}{!#}" '%s' "$REPLY"; else builtin read "$@"; fi
        }
        docker(){
          case "$1" in
            volume) [ "$VOLUMES" != '<error>' ] || return 1
              if [ "$2" = inspect ]; then [ "$3" = "$VOLUMES" ]; return; fi
              printf '%s\\n' "$VOLUMES" ;;
            ps) printf '%s\\n' "$CONTAINERS" ;;
            *) exit 91 ;;
          esac
        }
        DOCKER_CMD=docker; CONTROLLER_CONTAINER=smoke-controller; MANAGER_CONTAINER=smoke-manager
        DASHBOARD_CONTAINER=smoke-dashboard; WORKER_CONTAINER_PREFIX=smoke-worker-
        DEFAULT_DATA_VOLUME=smoke-data; DASHBOARD_VOLUME=smoke-dashboard-data
        AGENTTEAMS_NON_INTERACTIVE="$NON_INTERACTIVE"
        if prepare_stale_config "$FILE"; then echo "fresh:$AGENTTEAMS_WORKSPACE_DIR"; else echo upgrade; fi
      `, env) : spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
        $ErrorActionPreference='Stop'
        $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$null,[ref]$null)
        $helper=$ast.Find({param($node) $node -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $node.Name -eq 'Initialize-StaleConfig'},$true)
        if (-not $helper) { throw 'Missing Initialize-StaleConfig' }
        Invoke-Expression $helper.Extent.Text
        function Write-Log {}
        function Read-Host { $env:REPLY }
        function Get-Msg($key, $f) { "$key $f" }
        function docker {
          $global:LASTEXITCODE=0
          if ($args[0] -eq 'ps') { return $env:CONTAINERS }
          if ($args[0] -ne 'volume') { throw 'Unexpected Docker operation' }
          if ($env:VOLUMES -eq '<error>') { $global:LASTEXITCODE=1; return }
          return $env:VOLUMES
        }
        $script:CONTROLLER_CONTAINER='smoke-controller'; $script:MANAGER_CONTAINER='smoke-manager'
        $script:DASHBOARD_CONTAINER='smoke-dashboard'; $script:WORKER_CONTAINER_PREFIX='smoke-worker-'
        $script:DEFAULT_DATA_VOLUME='smoke-data'; $script:DASHBOARD_VOLUME='smoke-dashboard-data'
        $script:AGENTTEAMS_NON_INTERACTIVE=$env:NON_INTERACTIVE -eq '1'; $script:config=@{}
        try {
          if (Initialize-StaleConfig $env:FILE) { "fresh:$($script:config.WORKSPACE_DIR)" } else { 'upgrade' }
        } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 70 }
      `], { input: powershell, encoding: 'utf8', env: { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('AGENTTEAMS_'))), ...env } });
      assert.equal(result.status, expected, result.stderr);
      assert.equal(fs.readFileSync(state, 'utf8'), 'previous workspace');
      if (scenario === 'confirmed stale config') {
        assert.match(result.stdout, /^fresh:.+-workspace/m);
        assert.equal(fs.existsSync(file), false);
        const backup = fs.readdirSync(directory).find((name) => name.startsWith('manager.env.backup.'));
        assert.equal(fs.readFileSync(path.join(directory, backup, 'manager.env'), 'utf8'), original);
      } else {
        assert.equal(fs.readFileSync(file, 'utf8'), original);
        assert.deepEqual(fs.readdirSync(directory), ['manager.env', 'old-workspace']);
      }
    });
  }
}

test('external Higress requires both planes before installation and keeps direct mode unchanged', () => {
  const code = `
    log() { echo "$*"; }
    ${fn('_validate_external_higress')}
    _validate_external_higress
    echo "$AGENTTEAMS_AI_GATEWAY_URL $AGENTTEAMS_AI_GATEWAY_ADMIN_URL"
  `;
  assert.equal(bash(code).status, 0);
  const config = { AGENTTEAMS_HIGRESS_ADAPTER_MODE: 'external' };
  assert.match(bash(code, config).stderr, /AGENTTEAMS_AI_GATEWAY_URL/);
  config.AGENTTEAMS_AI_GATEWAY_URL = 'https://gateway.example:8443/';
  for (const url of ['', 'https://', 'http://user:secret@console', 'file:///etc', 'http://bad host']) {
    const result = bash(code, { ...config, AGENTTEAMS_AI_GATEWAY_ADMIN_URL: url });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /AGENTTEAMS_AI_GATEWAY_ADMIN_URL/);
    assert.doesNotMatch(result.stderr, /secret/);
  }
  config.AGENTTEAMS_AI_GATEWAY_ADMIN_URL = 'http://console:8001/';
  assert.match(bash(code, config).stdout, /https:\/\/gateway.example:8443 http:\/\/console:8001\n$/);
  config.AGENTTEAMS_UNIFIED_ENTRY = '1';
  assert.match(bash(code, config).stderr, /AGENTTEAMS_ENTRY_EXTERNAL_URL/);
  config.AGENTTEAMS_ENTRY_EXTERNAL_URL = 'https://entry.example';
  assert.equal(bash(code, config).status, 0);
  assert.match(fn('install_manager'), /_validate_external_higress \|\| exit 1[\s\S]*_controller_registry_args\n[\s\S]*"\$\{_ctrl_env_args\[@\]\}"/);
});

test('embedded Controller receives explicit registry settings without global secrets', () => {
  const run = bash(`
    ${fn('_controller_registry_args')}
    _ctrl_env_args=(-e ORIGINAL=1)
    _controller_registry_args
    printf '%s\\n' "\${_ctrl_env_args[@]}"
  `, { AGENTTEAMS_SKILLS_API_URL: 'nacos://skills:8848/ns', AGENTTEAMS_NACOS_REGISTRY_URI: 'nacos://packages:8848/ns', NACOS_AUTH_TYPE: 'custom', AGENTTEAMS_NACOS_PASSWORD: 'secret' });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, '-e\nORIGINAL=1\n-e\nAGENTTEAMS_SKILLS_API_URL=nacos://skills:8848/ns\n-e\nAGENTTEAMS_NACOS_REGISTRY_URI=nacos://packages:8848/ns\n-e\nNACOS_AUTH_TYPE=custom\n');
});

test('timeout diagnosis uses only current startup stages and never echoes raw errors', () => {
  for (const [event, match] of [['Gateway route init failed','route initialization'], ['Gateway not ready', 'Console initialization'], ['Starting EventSource', 'Manager startup timed out']]) {
    const result = bash(`
      log() { echo "$*"; }
      docker() { printf '%s\\n' 'Gateway route init failed' 'elected as leader, running cluster initialization' '${event} private-error'; }
      DOCKER_CMD=docker
      CONTROLLER_CONTAINER=example
      ${fn('_report_controller_bootstrap')}
      _report_controller_bootstrap
    `);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes(match), result.stdout);
    assert.doesNotMatch(result.stdout, /private-error/);
  }
});

test('external Matrix bootstrap resolves a fresh non-loopback static upstream on every container start', () => {
  for (const ip of ['172.21.0.8', '10.42.3.9', '']) {
    const result = bash(`
      ${fn('_external_matrix_bootstrap')}
      getent() {
        echo '127.0.0.1 STREAM localhost'
        echo '10.0.0.1 DGRAM noise'
        if [ -n "$TEST_IP" ]; then echo "$TEST_IP STREAM controller"; fi
      }
      exec() { echo "$AGENTTEAMS_MATRIX_URL $*"; }
      script="$(declare -f _external_matrix_bootstrap)"
      eval "$script"$'\\n_external_matrix_bootstrap'
    `, { TEST_IP: ip, AGENTTEAMS_MATRIX_URL: 'http://127.0.0.1:6167' });
    assert.equal(result.status, ip ? 0 : 1, result.stderr);
    if (ip) assert.equal(result.stdout.trim(), `http://${ip}:6167 supervisord -c /etc/supervisor/conf.d/supervisord.conf`);
    else assert.match(result.stderr, /routable Controller IPv4/);
  }
  assert.match(fn('install_manager'), /local _embedded_cmd=[\s\S]+HIGRESS_ADAPTER_MODE:-direct\}" = external[\s\S]+declare -f _external_matrix_bootstrap[\s\S]+"\$\{_embedded_cmd\[@\]\}"/);
});
