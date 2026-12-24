import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const bashSource = fs.readFileSync(new URL('../public/install.sh', import.meta.url), 'utf8');
const previewSource = fs.readFileSync(new URL('../public/install-preview.sh', import.meta.url), 'utf8');
const psSource = fs.readFileSync(new URL('../public/install.ps1', import.meta.url), 'utf8');
function fn(name, source = bashSource) {
  const found = source.match(new RegExp(`^${name}\\(\\) \\{\\n[\\s\\S]*?^\\}`, 'm'));
  assert.ok(found, `Missing Bash function: ${name}`);
  return found[0];
}
const previewFn = (name) => fn(name, previewSource);

test('Preview offers upgrade, clean reinstall and cancel only for existing interactive installs', (t) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-choice-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const run = (input, env = {}) => spawnSync('bash', ['-ec', `
    ${previewFn('msg')}
    ${previewFn('should_skip_step')}
    ${previewFn('step_existing')}
    ${previewFn('apply_existing_choice')}
    ${previewFn('prepare_upgrade_codex')}
    log() { echo "$*"; }
    die() { echo "$*"; exit 70; }
    prepare_stale_config() { return 1; }
    ${previewFn('load_upgrade_config')}
    detect_installed_data_volume() { echo smoke-data; }
    detect_installed_workspace() { echo "$HOME/workspace"; }
    inherit_legacy_copaw_worker_image() { :; }
    prepare_upgrade_dashboard() { :; }
    mock_docker() {
      case "$1" in
        ps) echo smoke-manager ;;
        inspect) [ -z "$MISSING_CONTAINER" ] || return 1; echo controller:v1.2.9 ;;
        volume) [ "$2" != rm ] || echo "removed $3" ;;
        container|stop|rm|network) : ;;
        *) exit 90 ;;
      esac
    }
    DOCKER_CMD=mock_docker MANAGER_CONTAINER=smoke-manager WORKER_CONTAINER_PREFIX=smoke-worker-
    DASHBOARD_VOLUME=smoke-dashboard-data DASHBOARD_CONTAINER=smoke-dashboard CONTROLLER_CONTAINER=smoke-controller
    AGENTTEAMS_VERSION=v1.3.0 AGENTTEAMS_QUICKSTART=1 AGENTTEAMS_LANGUAGE=zh
    if ! should_skip_step step_existing; then step_existing; fi
    if [ -z "$AGENTTEAMS_UPGRADE" ] && [ -n "$AGENTTEAMS_ADMIN_PASSWORD" ]; then exit 91; fi
    echo "continue:\${AGENTTEAMS_UPGRADE:-0}"
  `], { input, encoding: 'utf8', env: { PATH: '/usr/bin:/bin', HOME: home, ...env } });

  assert.equal(run('').stdout, 'continue:0\n');
  fs.writeFileSync(path.join(home, 'smoke-manager.env'), `AGENTTEAMS_WORKSPACE_DIR=${home}/workspace
AGENTTEAMS_MATRIX_APPSERVICE_ENABLED=false
AGENTTEAMS_ADMIN_USER=a
AGENTTEAMS_ADMIN_PASSWORD=b
AGENTTEAMS_MANAGER_PASSWORD=c
AGENTTEAMS_REGISTRATION_TOKEN=d
AGENTTEAMS_MANAGER_GATEWAY_KEY=e
AGENTTEAMS_MINIO_USER=f
AGENTTEAMS_MINIO_PASSWORD=g
  `);
  const cancel = run('3\n');
  assert.equal(cancel.status, 0, cancel.stderr);
  assert.match(cancel.stdout, /检测到已有 Manager 安装\n\n选择操作:\n  1\) 就地升级.*\n  2\) 全新重装.*\n  3\) 取消/);
  assert.match(cancel.stdout, /安装已取消/);
  assert.doesNotMatch(cancel.stdout, /continue:|保留数据升级|执行全新重装/);
  assert.match(run('1\ny\n').stdout, /v1\.2\.9 → v1\.3\.0[\s\S]*continue:1/);
  assert.match(run('1\ny\n', { MISSING_CONTAINER: '1' }).stdout, /原版本未知 → v1\.3\.0[\s\S]*continue:1/);
  assert.match(run('2\nwrong\n').stdout, /路径不匹配/);
  assert.match(run('').stdout, /安装已取消/);
  assert.match(run('wrong\n', { AGENTTEAMS_COMMAND: 'reinstall' }).stdout, /路径不匹配/);
  assert.match(run('', { AGENTTEAMS_NON_INTERACTIVE: '1' }).stdout, /continue:1/);
  const clean = run(`2\n${home}/workspace\n`);
  assert.equal(clean.status, 0, clean.stderr);
  assert.match(clean.stdout, /removed smoke-data\n/);
  assert.match(clean.stdout, /removed smoke-dashboard-data\n/);
  assert.match(clean.stdout, /removed smoke-manager-auth\n/);
  assert.match(clean.stdout, /continue:0/);
});

const plain = (text) => text.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '');

for (const language of ['zh', 'en']) {
  for (const status of ['unknown', 'unavailable', 'ready']) {
    test(`Bash ${language} summary identifies Dashboard once and describes ${status} model status`, () => {
      const result = spawnSync('bash', ['-c', `set -e
        ${fn('msg')}
        ${fn('log')}
        ${fn('unified_entry_url')}
        ${fn('dashboard_browser_url')}
        ${fn('print_install_summary')}
        AGENTTEAMS_LANGUAGE=${language}
        AGENTTEAMS_DASHBOARD_READY=1
        AGENTTEAMS_PORT_DASHBOARD=33000
        AGENTTEAMS_ADMIN_USER=admin
        AGENTTEAMS_ADMIN_PASSWORD=test-password
        AGENTTEAMS_LOCAL_ONLY=1
        MODEL_CONNECTION_STATUS=${status}
        print_install_summary
      `], { encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
      const output = plain(result.stdout);
      assert.match(output, /Dashboard[^\n]*http:\/\/127\.0\.0\.1:33000\//);
      assert.equal(output.match(/http:\/\/127\.0\.0\.1:33000\//g)?.length, 1);
      assert.doesNotMatch(output, /FluffyChat|Element Mobile|homeserver|alice|创建.*Worker|create.*Worker|192\.168\./);
      assert.match(output, language === 'zh' ? /仅本机/ : /localhost only/);
      if (status !== 'ready') assert.match(output, language === 'zh' ? /检查模型配置/ : /check.*model settings/);
    });
  }
}

test('PowerShell custom instances do not migrate another instance configuration from the working directory', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-ps-migration-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const original = path.join(directory, 'agentteams-manager.env');
  const target = path.join(directory, 'smoke-manager.env');
  fs.writeFileSync(original, 'AGENTTEAMS_LANGUAGE=zh\n');
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'
    $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Install-Manager'},$true)
    Invoke-Expression $fn.Extent.Text
    $env:AGENTTEAMS_LANGUAGE=''
    $script:AGENTTEAMS_LANGUAGE=$null
    $script:MANAGER_CONTAINER='smoke-manager'
    $script:AGENTTEAMS_ENV_FILE=$env:TEST_ENV_FILE
    $script:AGENTTEAMS_LOG_FILE=$env:TEST_ENV_FILE+'.log'
    function Get-AgentTeamsTimeZone { return 'Asia/Shanghai' }
    function Get-AgentTeamsLanguage { return 'zh' }
    function Get-Msg { param($Key) return $Key }
    function Write-Log { param($Message) }
    function Update-AgentTeamsKnownStableVersion { throw 'MIGRATION_CHECK_FINISHED' }
    try { Install-Manager } catch { if($_.Exception.Message -ne 'MIGRATION_CHECK_FINISHED'){throw} }
    exit 0
  `], { input: psSource, encoding: 'utf8', cwd: directory, env: { ...process.env, TEST_ENV_FILE: target } });
  assert.equal(result.status, 0, result.stderr);
  assert.ok(fs.existsSync(original), 'another instance configuration must remain in place');
  assert.equal(fs.existsSync(target), false);
});

test('Bash LAN hints appear only when external access is enabled', () => {
  const result = spawnSync('bash', ['-c', `set -e
    ${fn('msg')}
    ${fn('log')}
    ${fn('print_install_summary')}
    detect_lan_ip() { echo 192.0.2.10; }
    AGENTTEAMS_LANGUAGE=zh
    AGENTTEAMS_DASHBOARD_READY=1
    AGENTTEAMS_LOCAL_ONLY=0
    AGENTTEAMS_PORT_DASHBOARD=33000
    AGENTTEAMS_PORT_GATEWAY=38080
    print_install_summary
  `], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(plain(result.stdout), /局域网 Dashboard[^\n]*http:\/\/192\.0\.2\.10:33000\//);
  assert.match(plain(result.stdout), /Matrix[^\n]*http:\/\/192\.0\.2\.10:38080/);
});

test('Docker details are logged silently and command failures keep their exit status', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-output-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const log = path.join(directory, 'install.log');
  const result = spawnSync('bash', ['-c', `
    ${fn('run_logged')}
    run_logged printf 'container-id\n'
    run_logged bash -c 'echo registry-error >&2; exit 24'
    exit $?
  `], { encoding: 'utf8', env: { ...process.env, AGENTTEAMS_LOG_FILE: log } });
  assert.equal(result.status, 24);
  assert.doesNotMatch(result.stdout, /container-id/);
  assert.match(fs.readFileSync(log, 'utf8'), /container-id/);
  assert.match(result.stderr, /registry-error/);
});

test('quick start applies quiet defaults while preserving caller overrides', () => {
  for (const mode of ['AGENTTEAMS_QUICKSTART=1', 'AGENTTEAMS_NON_INTERACTIVE=1']) {
    const result = spawnSync('bash', ['-c', `set -e
      ${['step_llm', 'step_ports', 'step_domains', 'step_github', 'step_skills', 'step_dashboard'].map(previewFn).join('\n')}
      log() { echo "$*"; }
      AGENTTEAMS_LANGUAGE=zh
      ${mode}
      AGENTTEAMS_PORT_GATEWAY=28080
      AGENTTEAMS_AI_GATEWAY_DOMAIN=custom.example
      AGENTTEAMS_LLM_API_KEY=test-key
      AGENTTEAMS_SKILLS_API_URL=https://skills.sh
      step_llm; step_ports; step_domains; step_github; step_skills; step_dashboard
      printf '%s\\n' "$AGENTTEAMS_PORT_GATEWAY $AGENTTEAMS_PORT_CONSOLE $AGENTTEAMS_MATRIX_DOMAIN $AGENTTEAMS_AI_GATEWAY_DOMAIN $AGENTTEAMS_LLM_API_KEY $AGENTTEAMS_SKILLS_API_URL $AGENTTEAMS_PORT_DASHBOARD"
    `], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), '28080 18001 matrix-local.agentteams.io:28080 custom.example test-key https://skills.sh 13000');
  }
});

test('automatic image preparation lists and refreshes all release images even when cached', () => {
  const result = spawnSync('bash', ['-c', `set -e
    ${['msg', 'print_image_plan', '_check_install_image', '_check_version_images'].map(previewFn).join('\n')}
    log() { printf '%s\\n' "$*"; }
    podman() { [ "$1 $2" = 'image inspect' ] && echo linux/amd64; }
    DOCKER_CMD=podman
    resolve_image_tags() { EMBEDDED_IMAGE=controller:test; }
    manager_image_for_runtime() { echo manager:test; }
    pull_image_live() { [ "$2 $3" = '--platform linux/amd64' ] && echo "pull $4"; }
    AGENTTEAMS_LANGUAGE=en
    AGENTTEAMS_DASHBOARD_IMAGE=dashboard:test
    _check_version_images test linux/amd64
    AGENTTEAMS_DASHBOARD=0 _check_version_images test linux/amd64
  `], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.trim().split('\n'), [
    'Preparing installation images (3 total)',
    '  1. controller:test',
    '  2. manager:test',
    '  3. dashboard:test',
    'Worker images are downloaded on demand.',
    '[1/3] controller:test', 'pull controller:test',
    'Image ready: controller:test',
    '[2/3] manager:test', 'pull manager:test',
    'Image ready: manager:test',
    '[3/3] dashboard:test', 'pull dashboard:test',
    'Image ready: dashboard:test',
    'Preparing installation images (2 total)',
    '  1. controller:test',
    '  2. manager:test',
    'Worker images are downloaded on demand.',
    '[1/2] controller:test', 'pull controller:test',
    'Image ready: controller:test',
    '[2/2] manager:test', 'pull manager:test',
    'Image ready: manager:test',
  ]);
});

for (const available of [true, false]) test(`Dashboard volume maintenance stays offline with Controller image available=${available}`, () => {
  const result = spawnSync('bash', ['-c', `set -e
    ${previewFn('run_dashboard_volume_command')}
    podman() {
      case "$1" in
        container)
          [ "$*" = 'container inspect --format {{.Image}} smoke-controller' ] || return 1
          echo sha256:controller
          ;;
        image)
          case "\${!#}" in
            sha256:controller) ${available} ;;
            dash) echo sha256:dashboard ;;
            *) return 1 ;;
          esac
          ;;
        run) printf '%s\\n' "$@" ;;
        *) return 1 ;;
      esac
    }
    DOCKER_CMD=podman
    AGENTTEAMS_DASHBOARD_IMAGE=dash
    run_dashboard_volume_command smoke-controller 'cp -a /legacy/. /dest/ && chown -R 1001:1001 /dest' \
      -v smoke-dashboard-data:/dest -v '/tmp/export with spaces:/legacy:ro'
  `], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.trim().split('\n'), [
    'run', '--rm', '--pull=never', '--user', '0:0', '--entrypoint', '/bin/sh',
    '-v', 'smoke-dashboard-data:/dest', '-v', '/tmp/export with spaces:/legacy:ro',
    available ? 'sha256:controller' : 'sha256:dashboard', '-c', 'cp -a /legacy/. /dest/ && chown -R 1001:1001 /dest',
  ]);
});

test('preview reports the configured host ports for each entry mode', () => {
  const result = spawnSync('bash', ['-c', `set -e
    ${['msg', 'print_install_summary', 'unified_entry_url', 'dashboard_browser_url'].map(previewFn).join('\n')}
    log() { printf '%s\\n' "$*"; }
    AGENTTEAMS_LANGUAGE=en
    AGENTTEAMS_LOCAL_ONLY=1
    AGENTTEAMS_DASHBOARD_READY=1
    AGENTTEAMS_PORT_GATEWAY=28080
    AGENTTEAMS_PORT_CONSOLE=28001
    AGENTTEAMS_PORT_ELEMENT_WEB=28088
    AGENTTEAMS_PORT_DASHBOARD=23000
    AGENTTEAMS_UNIFIED_ENTRY=1 print_install_summary
    AGENTTEAMS_UNIFIED_ENTRY=0 print_install_summary
  `], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.match(/^Host ports:.*$/gm), [
    'Host ports: Gateway: 28080',
    'Host ports: Gateway: 28080, Higress Console: 28001, Element Web: 28088, Dashboard: 23000',
  ]);
});

test('data volume preparation is idempotent on Podman and preserves real errors', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-data-volume-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  for (const scenario of ['existing', 'missing', 'race', 'failure']) {
    const marker = path.join(directory, scenario);
    const result = spawnSync('bash', ['-c', `set -e
      ${previewFn('ensure_named_volume')}
      ${previewFn('prepare_data_volume')}
      error() { printf '%s\\n' "$*" >&2; }
      AGENTTEAMS_DATA_DIR=agentteams-data
      DOCKER_CMD=podman
      STATE=missing
      SCENARIO=${scenario}
      [ "$SCENARIO" != existing ] || STATE=existing
      podman() {
        case "$2" in
          inspect) [ "$STATE" = existing ] || [ -f "$MARKER" ] ;;
          create)
            touch "$MARKER.called"
            printf 'create\\n' >&2
            case "$SCENARIO" in
              race) touch "$MARKER"; echo 'volume already exists'; return 125 ;;
              failure) echo 'storage unavailable'; return 125 ;;
              existing) exit 99 ;;
              *) touch "$MARKER"; return 0 ;;
            esac ;;
          *) exit 98 ;;
        esac
      }
      prepare_data_volume
      printf '%s\\n' "\${DATA_MOUNT_ARGS[@]}"
    `], { encoding: 'utf8', env: { ...process.env, MARKER: marker } });
    if (scenario === 'failure') {
      assert.equal(result.status, 1);
      assert.match(result.stderr, /storage unavailable/);
    } else {
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stdout.trim(), '-v\nagentteams-data:/data');
      assert.equal(fs.existsSync(`${marker}.called`), scenario !== 'existing');
    }
  }
});

test('pull output is visible before the pull completes and preserves a failure status', async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-pull-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const capture = path.join(directory, 'pull.log');
  const proceed = path.join(directory, 'proceed');
  const child = spawn('bash', ['-c', `
    ${previewFn('pull_image_live')}
    mock_docker() {
      printf 'layer: Downloading 42%%\\n'
      for ((i=0; i<100; i++)); do [ ! -f "$PROCEED" ] || break; sleep 0.05; done
      printf 'manifest unknown\\n' >&2
      return 24
    }
    DOCKER_CMD=mock_docker
    pull_image_live "$CAPTURE" --platform linux/amd64 example.invalid/image:tag
  `], { env: { ...process.env, CAPTURE: capture, PROCEED: proceed, AGENTTEAMS_PULL_TTY: '0' } });
  let output = '';
  let streamed = false;
  child.stdout.on('data', (chunk) => {
    output += chunk;
    if (!streamed && output.includes('Downloading 42%') && !output.includes('manifest unknown')) {
      streamed = true;
      fs.writeFileSync(proceed, 'continue');
    }
  });
  const status = await new Promise((resolve, reject) => { child.on('close', resolve); child.on('error', reject); });
  assert.equal(status, 24);
  assert.equal(streamed, true);
  assert.match(fs.readFileSync(capture, 'utf8'), /manifest unknown/);
});

for (const language of ['zh', 'en']) {
  test(`PowerShell ${language} summary prefers Dashboard and hides invalid mobile and model hints`, () => {
    const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
      $ErrorActionPreference='Stop'
      $source=[Console]::In.ReadToEnd(); $tokens=$null; $errors=$null
      $ast=[System.Management.Automation.Language.Parser]::ParseInput($source,[ref]$tokens,[ref]$errors)
      $start=$source.IndexOf('$script:Messages =')
      $end=$source.IndexOf('function Get-Msg', $start)
      if($start -lt 0 -or $end -lt 0){throw 'Missing translations'}
      Invoke-Expression $source.Substring($start,$end-$start)
      foreach($name in @('Get-Msg','Write-Log','Get-UnifiedEntryUrl','Get-DashboardBrowserUrl','Show-InstallSummary')) {
        $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq $name},$true)
        if(-not $fn){throw "Missing function: $name"}
        Invoke-Expression $fn.Extent.Text
      }
      $script:AGENTTEAMS_LANGUAGE='${language}'
      $script:AGENTTEAMS_DASHBOARD_READY=$true
      $script:ModelConnectionStatus='unavailable'
      $script:config=@{PORT_DASHBOARD='33000';ADMIN_USER='admin';ADMIN_PASSWORD='test-password';LOCAL_ONLY='1'}
      Show-InstallSummary
      Get-Msg 'output.manager_detected' -f 0
    `], { input: psSource, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const output = plain(result.stdout);
    assert.match(output, /Dashboard[^\n]*http:\/\/127\.0\.0\.1:33000\//);
    assert.equal(output.match(/http:\/\/127\.0\.0\.1:33000\//g)?.length, 1);
    assert.doesNotMatch(output, /FluffyChat|Element Mobile|homeserver|alice|创建.*Worker|create.*Worker/);
    assert.match(output, language === 'zh' ? /检查模型配置/ : /check.*model settings/);
    assert.match(output, /0s/);
    assert.doesNotMatch(output, /\{0\}/);
  });
}

test('Bash readiness progress ends its line before reporting success', () => {
  const result = spawnSync('bash', ['-c', `
    ${fn('wait_manager_ready')}
    log() { printf '%s\\n' "$1"; }
    msg() { printf '%s' "$1"; }
    sleep() { :; }
    mock_docker() { if [ "$elapsed" -ge 5 ]; then echo '{"agents":[]}'; else return 1; fi; }
    DOCKER_CMD=mock_docker
    AGENTTEAMS_MANAGER_RUNTIME=qwenpaw
    AGENTTEAMS_READY_TIMEOUT=10
    wait_manager_ready smoke-manager
  `], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(plain(result.stdout), /install\.wait_ready\.waiting\ninstall\.wait_ready\.ok/);
});

test('PowerShell embedded startup leaves model gateway configuration to the Controller', () => {
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'
    $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Install-Manager'},$true)
    $guard=$fn.FindAll({param($n) $n -is [System.Management.Automation.Language.IfStatementAst] -and $n.Extent.Text.Contains('New-OpenAICompatProvider -BaseUrl')},$true) | Sort-Object { $_.Extent.Text.Length } | Select-Object -First 1
    if(-not $guard){throw 'Missing legacy provider guard'}
    $script:AGENTTEAMS_USE_EMBEDDED='1'
    $config=@{LLM_PROVIDER='openai-compat'}
    function New-OpenAICompatProvider { throw 'Installer must not overwrite the embedded gateway' }
    Invoke-Expression $guard.Extent.Text
    'PASS'
  `], { input: psSource, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /PASS/);
});

test('Bash upgrade updates the selected Manager image without rewriting model or runtime settings', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-upgrade-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const trace = path.join(directory, 'commands.log');
  const result = spawnSync('bash', ['-c', `set -e
    ${fn('update_installed_manager_image')}
    log() { :; }; msg() { printf '%s' "$1"; }; sleep() { :; }; die() { exit 70; }
    attempts=0
    mock_docker() { printf '%s\\n' "$*" >> "$TRACE_FILE"; attempts=$((attempts+1)); [ "$attempts" -gt 1 ]; }
    DOCKER_CMD=mock_docker
    CONTROLLER_CONTAINER=smoke-controller
    update_installed_manager_image example.invalid/harness-openclaw:v1.2.7
    echo UPDATED
  `], { encoding: 'utf8', env: { ...process.env, AGENTTEAMS_LOG_FILE: path.join(directory, 'install.log'), TRACE_FILE: trace } });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /UPDATED/);
  const calls = fs.readFileSync(trace, 'utf8');
  assert.equal(calls.trim().split('\n').length, 2);
  assert.match(calls, /agt update manager --name default --image example\.invalid\/harness-openclaw:v1\.2\.7/);
  assert.doesNotMatch(calls, /--model|--runtime/);
});

test('PowerShell upgrade retries token initialization and updates only the Manager image', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'installer-ps-upgrade-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const trace = path.join(directory, 'commands.log');
  const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
    $ErrorActionPreference='Stop'
    $tokens=$null; $errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Update-InstalledManagerImage'},$true)
    Invoke-Expression $fn.Extent.Text
    function Write-Log { param($Message) }
    function Get-Msg { param($Key) return $Key }
    function Start-Sleep { param($Seconds) }
    $script:attempts=0
    function docker { Add-Content -LiteralPath $env:TRACE_FILE -Value ($args -join ' '); $script:attempts++; $global:LASTEXITCODE=if($script:attempts -gt 1){0}else{1} }
    $script:AGENTTEAMS_LOG_FILE=$env:TRACE_FILE+'.details'
    $script:CONTROLLER_CONTAINER='smoke-controller'
    Update-InstalledManagerImage -Image example.invalid/harness-openclaw:v1.2.7
    'UPDATED'
  `], { input: psSource, encoding: 'utf8', env: { ...process.env, TRACE_FILE: trace } });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /UPDATED/);
  const calls = fs.readFileSync(trace, 'utf8');
  assert.equal(calls.trim().split('\n').length, 2);
  assert.match(calls, /agt update manager --name default --image example\.invalid\/harness-openclaw:v1\.2\.7/);
  assert.doesNotMatch(calls, /--model|--runtime/);
});

for (const language of ['zh', 'en']) {
  test(`PowerShell chooses ${language} before printing its first startup heading`, () => {
    const result = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', `
      $ErrorActionPreference='Stop'
      $source=[Console]::In.ReadToEnd(); $tokens=$null; $errors=$null
      $ast=[System.Management.Automation.Language.Parser]::ParseInput($source,[ref]$tokens,[ref]$errors)
      $start=$source.IndexOf('$script:Messages ='); $end=$source.IndexOf('function Get-Msg', $start)
      Invoke-Expression $source.Substring($start,$end-$start)
      foreach($name in @('Get-Msg','Write-Log','Install-Manager')) {
        $fn=$ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq $name},$true)
        Invoke-Expression $fn.Extent.Text
      }
      $script:AGENTTEAMS_LANGUAGE=$null
      $env:AGENTTEAMS_LANGUAGE='${language}'
      function Get-AgentTeamsTimeZone { return 'Asia/Shanghai' }
      function Update-AgentTeamsKnownStableVersion { throw 'HEADER_CHECK_FINISHED' }
      try { Install-Manager } catch { if($_.Exception.Message -ne 'HEADER_CHECK_FINISHED'){throw} }
      exit 0
    `], { input: psSource, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.match(plain(result.stdout), language === 'zh' ? /=== AgentTeams 安装 ===/ : /=== AgentTeams Installation ===/);
  });
}

test('Bash explicit Manager runtime upgrade updates the image and runtime together', (t) => {
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'installer-runtime-upgrade-'));
  t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
  const trace=path.join(directory,'commands.log');
  const result=spawnSync('bash',['-c',`set -e
    ${fn('update_installed_manager_image')}
    log(){ :; }; msg(){ :; }; die(){ exit 70; }
    docker(){ printf '%s\\n' "$*" > "$TRACE_FILE"; }
    DOCKER_CMD=docker; CONTROLLER_CONTAINER=isolated-controller; AGENTTEAMS_MANAGER_RUNTIME=hermes
    update_installed_manager_image example.invalid/harness-hermes:test
  `],{encoding:'utf8',env:{...process.env,AGENTTEAMS_LOG_FILE:path.join(directory,'install.log'),TRACE_FILE:trace}});
  assert.equal(result.status,0,result.stderr);
  const call=fs.readFileSync(trace,'utf8');assert.match(call,/--runtime hermes/);assert.match(call,/--image example\.invalid\/harness-hermes:test/);assert.doesNotMatch(call,/--model/);
});

test('PowerShell explicit Manager runtime upgrade keeps its image and runtime consistent', (t) => {
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'installer-runtime-ps-'));
  t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));const trace=path.join(directory,'commands.log');
  const result=spawnSync('pwsh',['-NoProfile','-NonInteractive','-Command',`
    $ErrorActionPreference='Stop';$tokens=$null;$errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    $fn=$ast.Find({param($n)$n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Update-InstalledManagerImage'},$true)
    Invoke-Expression $fn.Extent.Text
    function Write-Log {};function Get-Msg {};function docker {Set-Content -LiteralPath $env:TRACE_FILE -Value ($args -join ' ');$global:LASTEXITCODE=0}
    $script:CONTROLLER_CONTAINER='isolated-controller';$script:AGENTTEAMS_LOG_FILE=$env:TRACE_FILE+'.details';$script:config=@{MANAGER_RUNTIME='hermes'}
    Update-InstalledManagerImage -Image example.invalid/harness-hermes:test
  `],{encoding:'utf8',input:psSource,env:{...process.env,TRACE_FILE:trace}});
  assert.equal(result.status,0,result.stderr);
  const call=fs.readFileSync(trace,'utf8');assert.match(call,/--runtime hermes/);assert.match(call,/--image example\.invalid\/harness-hermes:test/);assert.doesNotMatch(call,/--model/);
});

test('PowerShell preserves the running Manager runtime over an older installer env default', (t) => {
  const directory=fs.mkdtempSync(path.join(os.tmpdir(),'installer-saved-runtime-'));
  t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
  const saved=path.join(directory,'manager.env');
  fs.writeFileSync(saved,['ADMIN_USER=operator','ADMIN_PASSWORD=saved','MANAGER_PASSWORD=saved','REGISTRATION_TOKEN=saved','MINIO_USER=operator','MINIO_PASSWORD=saved','MANAGER_GATEWAY_KEY=saved','MATRIX_APPSERVICE_ENABLED=false','DATA_DIR=retained-data','WORKSPACE_DIR=/retained-workspace','MANAGER_RUNTIME=qwenpaw'].map(x=>'AGENTTEAMS_'+x).join('\n'));
  const result=spawnSync('pwsh',['-NoProfile','-NonInteractive','-Command',`
    $ErrorActionPreference='Stop';$tokens=$null;$errors=$null
    $ast=[System.Management.Automation.Language.Parser]::ParseInput([Console]::In.ReadToEnd(),[ref]$tokens,[ref]$errors)
    foreach($name in @('Load-UpgradeConfig','Initialize-StaleConfig','Step-Existing','Step-ManagerRuntime')) {
      $fn=$ast.Find({param($n)$n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq $name},$true)
      Invoke-Expression $fn.Extent.Text
    }
    function Write-Log {};function Get-Msg {'message'};function Prepare-UpgradeDashboard {}
    function Get-InstalledStorage {@{Data='retained-data';Workspace='/retained-workspace'}}
    function docker {
      $global:LASTEXITCODE=0
      switch($args[0]) {
        'ps' {'isolated-manager'}
        'volume' {if($args[1] -eq 'ls'){'retained-data'}}
        'inspect' {if($args -contains '{{range .Config.Env}}{{println .}}{{end}}'){'AGENTTEAMS_MANAGER_RUNTIME=hermes'}else{'example.invalid/manager:old'}}
        default {throw 'Unexpected mutation'}
      }
    }
    $script:config=@{};$script:InstallEnvKeys=@{};$script:AGENTTEAMS_NON_INTERACTIVE=$true
    $script:AGENTTEAMS_ENV_FILE=$env:TEST_SAVED_ENV;$script:CONTROLLER_CONTAINER='isolated-controller';$script:MANAGER_CONTAINER='isolated-manager';$script:WORKER_CONTAINER_PREFIX='isolated-worker-'
    Step-Existing;Step-ManagerRuntime
    if($script:config.MANAGER_RUNTIME -ne 'hermes'){throw "Running Manager runtime was overwritten: $($script:config.MANAGER_RUNTIME)"}
  `],{encoding:'utf8',input:psSource,env:{...process.env,TEST_SAVED_ENV:saved}});
  assert.equal(result.status,0,result.stderr);
});
