import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

function functionsFrom(ext, names) {
  const source = readFileSync(new URL('../public/install.' + ext, import.meta.url), 'utf8')
  return names.map(name => {
    const start = source.indexOf('\n' + (ext === 'sh' ? name + '() {' : 'function ' + name + ' {'))
    assert.ok(start >= 0)
    return source.slice(start, source.indexOf('\n}', start) + 2)
  }).join('\n')
}
const env = {PATH: process.env.PATH, HOME: process.env.HOME, AGENTTEAMS_MANAGER_RUNTIME: 'antigravity'}
test('Bash selects native image without model and rejects unsupported settings', () => {
  const code = functionsFrom('sh', ['validate_manager_runtime', 'manager_image_for_runtime', 'step_llm'])
  const run = spawnSync('bash', ['-ec', code + '\n' + [
    'die() { exit 9; }',
    'step_llm',
    'test -z "$AGENTTEAMS_LLM_API_KEY$AGENTTEAMS_DEFAULT_MODEL"',
    'if (validate_manager_runtime); then exit 1; fi',
    'AGENTTEAMS_ANTIGRAVITY_IMAGE=fixture:1',
    'validate_manager_runtime',
    'test "$(manager_image_for_runtime antigravity)" = fixture:1',
    'if (AGENTTEAMS_MATRIX_E2EE=1 validate_manager_runtime); then exit 2; fi',
    'if (AGENTTEAMS_USE_EMBEDDED=0 validate_manager_runtime); then exit 3; fi',
    'if (AGENTTEAMS_MANAGER_RUNTIME=hermes AGENTTEAMS_DEFAULT_WORKER_RUNTIME=antigravity AGENTTEAMS_ANTIGRAVITY_IMAGE= validate_manager_runtime); then exit 4; fi',
  ].join('\n')], { env, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
})
test('PowerShell starts keyless and checks native Docker prerequisites', {
  skip: spawnSync('pwsh', ['-Version']).error?.code === 'ENOENT'
}, () => {
  const code = functionsFrom('ps1', ['Assert-ManagerRuntime', 'Step-Llm'])
  const run = spawnSync('pwsh', ['-NoProfile', '-Command', code + '\n' + [
    "$ErrorActionPreference = 'Stop'",
    "$config = @{MANAGER_RUNTIME='antigravity'}",
    "$AGENTTEAMS_USE_EMBEDDED='1'",
    "$AGENTTEAMS_VERSION='v1.3.1'",
    'Step-Llm',
    "if ($config.LLM_API_KEY -ne '' -or $config.DEFAULT_MODEL -ne '') { exit 1 }",
    'try { Assert-ManagerRuntime; exit 2 } catch { if ($_ -notmatch "ANTIGRAVITY_IMAGE") {throw} }',
    "$config.ANTIGRAVITY_IMAGE='fixture:1'",
    'Assert-ManagerRuntime',
    "$config.MATRIX_E2EE='1'",
    'try { Assert-ManagerRuntime; exit 3 } catch { if ($_ -notmatch "E2EE") {throw} }',
    'exit 0',
  ].join('\n')], { env, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
})

test('PowerShell follows Core across upgrades and keeps explicit subscription images', {
  skip: spawnSync('pwsh', ['-Version']).error?.code === 'ENOENT'
}, () => {
  const code = functionsFrom('ps1', ['Resolve-SubscriptionImages', 'Assert-ManagerRuntime'])
  const run = spawnSync('pwsh', ['-NoProfile', '-Command', code + '\n' + [
    "$ErrorActionPreference = 'Stop'",
    "$config = @{MANAGER_RUNTIME='antigravity'; DEFAULT_WORKER_RUNTIME='qoder-subscription'}",
    "$AGENTTEAMS_USE_EMBEDDED='1'",
    "$AGENTTEAMS_REGISTRY='reg'",
    "$AGENTTEAMS_VERSION='v1.3.1'",
    'Resolve-SubscriptionImages',
    'if ($config.QODER_SUBSCRIPTION_IMAGE -or $config.ANTIGRAVITY_IMAGE) { exit 1 }',
    "$AGENTTEAMS_VERSION='v1.3.2'",
    'Resolve-SubscriptionImages',
    'Assert-ManagerRuntime',
    "if ($config.QODER_SUBSCRIPTION_IMAGE -ne 'reg/agentteams/agentteams-harness-qoder:v1.3.2') { exit 2 }",
    "if ($config.ANTIGRAVITY_IMAGE -ne 'reg/agentteams/agentteams-harness-antigravity:v1.3.2') { exit 3 }",
    "$AGENTTEAMS_VERSION='v1.3.3'",
    "$env:AGENTTEAMS_QODER_SUBSCRIPTION_IMAGE='custom:1'",
    'Resolve-SubscriptionImages',
    "if ($config.QODER_SUBSCRIPTION_IMAGE -ne 'custom:1' -or $config.ANTIGRAVITY_IMAGE -notlike '*:v1.3.3') { exit 4 }",
    "$config.MANAGER_RUNTIME='qoder-subscription'",
    'try { Assert-ManagerRuntime; exit 5 } catch { if ($_ -notmatch "Leaders") {throw} }',
    "$config.MANAGER_RUNTIME='hermes'; $config.MATRIX_E2EE='1'",
    'try { Assert-ManagerRuntime; exit 6 } catch { if ($_ -notmatch "E2EE") {throw} }',
    'exit 0'
  ].join('\n')], {env, encoding:'utf8'})
  assert.equal(run.status, 0, run.stderr)
})

test('Bash accepts only Qoder subscription Workers on unencrypted embedded Docker', () => {
  const code = functionsFrom('sh', ['validate_manager_runtime'])
  const run = spawnSync('bash', ['-ec', code + '\n' + [
    'die() { exit 9; }',
    'AGENTTEAMS_MANAGER_RUNTIME=hermes',
    'AGENTTEAMS_DEFAULT_WORKER_RUNTIME=qoder-subscription',
    'if (validate_manager_runtime); then exit 1; fi',
    'QODER_SUBSCRIPTION_IMAGE=fixture:1',
    'validate_manager_runtime',
    'if (AGENTTEAMS_MATRIX_E2EE=1 validate_manager_runtime); then exit 2; fi',
    'if (AGENTTEAMS_USE_EMBEDDED=0 validate_manager_runtime); then exit 3; fi',
    'if (AGENTTEAMS_MANAGER_RUNTIME=qoder-subscription validate_manager_runtime); then exit 4; fi',
    'if (AGENTTEAMS_DEFAULT_WORKER_RUNTIME=qoder validate_manager_runtime); then exit 5; fi'
  ].join('\n')], {env, encoding:'utf8'})
  assert.equal(run.status, 0, run.stderr)
})

for (const key of ['QWENPAW_CHATGPT_IMAGE', 'DEEPSEEK_CHATGPT_IMAGE']) {
  const name = 'AGENTTEAMS_' + key
  const image = 'registry.local:5000/worker@sha256:' + 'a'.repeat(64)
  const saved = name + '=' + image

  test('Bash saves, restores and forwards ' + name + ' only when configured', () => {
    const source = readFileSync(new URL('../public/install.sh', import.meta.url), 'utf8')
    const setting = source.split('\n').find(line => line.startsWith(name + '='))
    const argument = source.split('\n').find(line => line.includes('-e "${_ctrl_env_prefix}' + key + '='))
    assert.ok(setting && argument)
    const code = functionsFrom('sh', ['load_upgrade_config']) + '\n' + [
      '_ctrl_env_prefix=AGENTTEAMS_',
      'emit() { echo "' + setting + '"; set -- ' + argument.trim() + '; echo "$2"; }',
      'emit',
      'load_upgrade_config /dev/null/nonexistent',
      'emit',
      '_INSTALL_ENV_KEYS=" ' + name + ' "',
      name + '=custom:2',
      'load_upgrade_config /dev/null/nonexistent',
      'emit'
    ].join('\n')
    const run = spawnSync('bash', ['-ec', code], {env: {...env, AGENTTEAMS_RECOVERED_CONFIG: saved}, encoding: 'utf8'})
    assert.equal(run.status, 0, run.stderr)
    assert.deepEqual(run.stdout.trim().split('\n'), [name + '=', saved, name + '=custom:2'].flatMap(item => [item, item]))
  })

  test('PowerShell saves, restores and forwards ' + name + ' only when configured', {
    skip: spawnSync('pwsh', ['-Version']).error?.code === 'ENOENT'
  }, () => {
    const source = readFileSync(new URL('../public/install.ps1', import.meta.url), 'utf8')
    const setting = source.split('\n').find(line => line.startsWith(name + '='))
    const argument = source.split('\n').find(line => line.includes('"-e", "' + name + '='))
    assert.ok(setting && argument)
    const code = functionsFrom('ps1', ['Load-UpgradeConfig', 'Resolve-SubscriptionImages']) + '\n' + [
      "$ErrorActionPreference='Stop'",
      "$config=@{}; $InstallEnvKeys=@{}; $AGENTTEAMS_VERSION='v1.3.2'",
      "$AGENTTEAMS_ENV_FILE='missing-chatgpt-fixture.env'",
      "$RecoveredConfig='" + saved + "'",
      'function Emit-Image { Resolve-SubscriptionImages; "' + setting + '"; @(' + argument.trim().replace(/,$/, '') + ')[1] }',
      'Emit-Image',
      'Load-UpgradeConfig',
      'Emit-Image',
      '$InstallEnvKeys.' + name + '=$true',
      '$env:' + name + "='custom:2'",
      'Load-UpgradeConfig',
      'Emit-Image'
    ].join('\n')
    const run = spawnSync('pwsh', ['-NoProfile', '-Command', code], {env, encoding: 'utf8'})
    assert.equal(run.status, 0, run.stderr)
    assert.deepEqual(run.stdout.trim().split(/\r?\n/), [name + '=', saved, name + '=custom:2'].flatMap(item => [item, item]))
  })
}
