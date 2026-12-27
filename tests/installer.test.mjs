import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { checkRelease, prepareCoreInstaller, sha256 } from '../scripts/update-installer.mjs';

const metadata = JSON.parse(fs.readFileSync(new URL('../installer-release.json', import.meta.url), 'utf8'));
const source = fs.readFileSync(new URL('../public/agentteams-install.sh', import.meta.url), 'utf8');
const prelude = source.slice(0, source.indexOf('\n_normalize_version()')).replace('website_main() {\n', '');
function shellFunction(name, installer = source) {
  const match = installer.match(new RegExp(`^${name}\\(\\) \\{\\n[\\s\\S]*?^\\}`, 'm'));
  assert.ok(match, `Missing installer function: ${name}`);
  return match[0];
}
function shell(code, env = {}) {
  return spawnSync('bash', ['-c', code], { encoding: 'utf8', env: { PATH: '/usr/bin:/bin', ...env } });
}

test('stable promotion requires a matching published release, not main or a preview', () => {
  const release = { tag_name: metadata.version, published_at: metadata.publishedAt, draft: false, prerelease: false };
  checkRelease(release, metadata.version);
  for (const change of [{ draft: true }, { prerelease: true }, { published_at: null }, { tag_name: 'main' }]) {
    assert.throws(() => checkRelease({ ...release, ...change }, metadata.version), /published stable release/);
  }
  assert.throws(() => checkRelease({ ...release, tag_name: 'main' }, 'main'), /published stable release/);
  assert.equal(sha256(source), metadata.sha256);
  assert.equal(metadata.sourceURL, 'https://github.com/agentteams-group/agentteams-group.github.io/blob/main/public/install.sh');
});

test('fresh install and wizard back navigation keep the promoted version without querying latest', () => {
  const result = shell(`${prelude}
    _refresh_known_stable_version() { echo 'Unexpected release lookup' >&2; exit 90; }
    resolve_image_tags() { printf '%s:%s\\n' "$AGENTTEAMS_VERSION" "$AGENTTEAMS_AUTO_VERSION"; }
    ${shellFunction('step_version')}
    step_version
    unset AGENTTEAMS_VERSION
    AGENTTEAMS_AUTO_VERSION=0
    step_version
  `);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `${metadata.version}:1\n${metadata.version}:1\n`);
});

test('explicit version overrides remain explicit and do not change the website default', () => {
  const result = shell(`${prelude}
    _refresh_known_stable_version() { exit 90; }
    resolve_image_tags() { printf '%s:%s\\n' "$AGENTTEAMS_VERSION" "$AGENTTEAMS_AUTO_VERSION"; }
    ${shellFunction('step_version')}
    step_version
  `, { AGENTTEAMS_VERSION: 'v1.2.4' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, 'v1.2.4:0\n');
});

function checkVersionOption(t, installer) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'agentteams-version-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const harness = installer.replace(
    'AGENTTEAMS_COMMAND="${1:-manager}"\ncheck_container_runtime',
    `check_container_runtime() { :; }
    install_manager() {
      clear_step_vars step_version
      step_version
      printf 'INSTALL:%s:%s:%s\\n' "$AGENTTEAMS_VERSION" "$AGENTTEAMS_AUTO_VERSION" "$AGENTTEAMS_QUICKSTART"
      printf 'IMAGE:%s\\n' "$EMBEDDED_IMAGE"
    }`,
  );
  const run = (args) => spawnSync('bash', ['-s', '--', ...args], {
    input: harness, cwd: directory, encoding: 'utf8', timeout: 5000,
    env: {
      PATH: '/usr/bin:/bin', HOME: directory, AGENTTEAMS_NON_INTERACTIVE: '1',
      AGENTTEAMS_REGISTRY: 'registry.example', AGENTTEAMS_VERSION: 'v1.2.7',
    },
  });
  for (const { args, quickstart } of [
    { args: ['-v', '1.2.8'], quickstart: 1 },
    { args: ['--manual', '-v', 'v1.2.8'], quickstart: 0 },
    { args: ['-v', '1.2.8', '--manual', 'manager'], quickstart: 0 },
  ]) {
    const result = run(args);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, new RegExp(`^INSTALL:v1\\.2\\.8:0:${quickstart}$`, 'm'));
    assert.match(result.stdout, /^IMAGE:registry\.example\/agentteams\/agentteams-embedded:v1\.2\.8$/m);
  }
  for (const args of [['-v'], ['-v', '--manual'], ['-v', '1.2']]) {
    const result = run(args);
    assert.equal(result.status, 1, result.stderr || result.stdout);
    assert.match(result.stderr, /-v requires a version/);
    assert.doesNotMatch(result.stdout, /^INSTALL:/m);
  }
}

test('Bash pipe accepts a version option and retains the pin when going back', (t) => {
  checkVersionOption(t, source);
});

test('Preview Bash pipe accepts a version option and retains the pin when going back', (t) => {
  const preview = fs.readFileSync(new URL('../public/install-preview.sh', import.meta.url), 'utf8');
  checkVersionOption(t, preview);
});

test('Dashboard unified entry accepts an unprefixed Core version in each Bash installer', () => {
  for (const file of ['install.sh', 'agentteams-install.sh', 'install-preview.sh']) {
    const installer = fs.readFileSync(new URL(`../public/${file}`, import.meta.url), 'utf8');
    const result = shell(`
      ${shellFunction('_normalize_version', installer)}
      ${shellFunction('_ver_lt', installer)}
      ${shellFunction('configure_unified_entry_version', installer)}
      error() { printf '%s\\n' "$*" >&2; }
      AGENTTEAMS_VERSION=1.3.0 AGENTTEAMS_UNIFIED_ENTRY=1 configure_unified_entry_version
    `);
    assert.equal(result.status, 0, `${file}: ${result.stderr}`);
  }
});

test('missing pinned embedded image stops instead of pulling latest', () => {
  const result = shell(`${prelude}
    AGENTTEAMS_AUTO_VERSION=0
    AGENTTEAMS_REGISTRY=example.invalid
    DOCKER_CMD=mock_docker
    mock_docker() { case "$*" in *:latest) return 0 ;; *) return 1 ;; esac; }
    log() { :; }
    msg() { :; }
    _ver_lt() { return 1; }
    die() { printf '%s\\n' "$*" >&2; exit 70; }
    ${shellFunction('pull_image_live')}
    ${shellFunction('resolve_embedded_image')}
    resolve_embedded_image
  `);
  assert.equal(result.status, 70, result.stderr);
  // A fallback would succeed in this mock, so it must not be attempted.
  assert.match(result.stderr, /Pinned embedded image .* is unavailable. Refusing fallback to latest/);
});

test('available pinned image is selected successfully', () => {
  const result = shell(`${prelude}
    AGENTTEAMS_AUTO_VERSION=0
    AGENTTEAMS_REGISTRY=example.invalid
    DOCKER_CMD=mock_docker
    mock_docker() { return 0; }
    log() { :; }
    msg() { :; }
    ${shellFunction('pull_image_live')}
    ${shellFunction('resolve_embedded_image')}
    resolve_embedded_image
    printf '%s\\n' "$EMBEDDED_IMAGE"
  `);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `example.invalid/agentteams/agentteams-embedded:${metadata.version}\n`);
});

const harnessImages = {
  WORKER_IMAGE: 'openclaw',
  QWENPAW_WORKER_IMAGE: 'qwenpaw',
  HERMES_WORKER_IMAGE: 'hermes',
  DEEPSEEK_HARNESS_WORKER_IMAGE: 'deepseek',
  OPENHUMAN_WORKER_IMAGE: 'openhuman',
  CODEX_WORKER_IMAGE: 'codex',
};
function resolvedImages(env = {}, installer = source) {
  const names = [...Object.keys(harnessImages), 'MANAGER_IMAGE', 'MANAGER_QWENPAW_IMAGE', 'CLAUDECODE_WORKER_IMAGE', 'ANTIGRAVITY_IMAGE', 'QODER_SUBSCRIPTION_IMAGE'];
  const result = shell(`${installer.slice(0, installer.indexOf('\n_normalize_version()')).replace('website_main() {\n', '')}
    ${shellFunction('_normalize_version', installer)}
    ${shellFunction('_ver_lt', installer)}
    ${shellFunction('_supports_deepseek_harness', installer)}
    ${shellFunction('resolve_image_tags', installer)}
    AGENTTEAMS_REGISTRY=registry.example
    resolve_image_tags
    ${names.map((name) => `printf '${name}=%s\\n' "$${name}"`).join('\n')}
  `, env);
  assert.equal(result.status, 0, result.stderr);
  return Object.fromEntries(result.stdout.trim().split('\n').map((line) => line.split('=')));
}

test('promoted installer selects six versioned Harness images and shares Manager images', () => {
  const images = resolvedImages();
  for (const [name, runtime] of Object.entries(harnessImages)) {
    assert.equal(images[name], `registry.example/agentteams/agentteams-harness-${runtime}:${runtime === 'openclaw' ? 'v1.2.8' : metadata.version}`);
  }
  assert.equal(images.MANAGER_IMAGE, images.WORKER_IMAGE);
  assert.equal(images.MANAGER_QWENPAW_IMAGE, images.QWENPAW_WORKER_IMAGE);
});

test('new Core versions retain the last OpenClaw compatibility image', () => {
  for (const images of [
    resolvedImages({ AGENTTEAMS_VERSION: 'v9.8.7' }),
    resolvedImages({}, prepareCoreInstaller(source, 'sh', metadata.version, 'v9.8.7')),
  ]) {
    for (const [name, runtime] of Object.entries(harnessImages)) {
      assert.equal(images[name], `registry.example/agentteams/agentteams-harness-${runtime}:${runtime === 'openclaw' ? 'v1.2.8' : 'v9.8.7'}`);
    }
  }
});

test('runtime version overrides and historical Core image defaults remain available', () => {
  const images = resolvedImages({ AGENTTEAMS_VERSION: 'v9.8.7', AGENTTEAMS_DEEPSEEK_HARNESS_WORKER_VERSION: 'v1.2.4', AGENTTEAMS_CODEX_WORKER_VERSION: 'v1.2.5' });
  assert.equal(images.DEEPSEEK_HARNESS_WORKER_IMAGE, 'registry.example/agentteams/agentteams-harness-deepseek:v1.2.4');
  assert.equal(images.CODEX_WORKER_IMAGE, 'registry.example/agentteams/agentteams-harness-codex:v1.2.5');
  const legacy = resolvedImages({ AGENTTEAMS_VERSION: 'v1.2.6' });
  assert.equal(legacy.WORKER_IMAGE, 'registry.example/agentteams/agentteams-worker:v1.2.6');
  assert.equal(legacy.DEEPSEEK_HARNESS_WORKER_IMAGE, 'registry.example/agentteams/agentteams-deepseek-harness-worker:v0.1.1');
  assert.equal(legacy.CODEX_WORKER_IMAGE, 'registry.example/agentteams/agentteams-harness-codex:v0.1.0');
});

test('Claude Code image follows the first supported Core release or an explicit override', () => {
  assert.equal(resolvedImages({ AGENTTEAMS_VERSION: 'v1.2.8' }).CLAUDECODE_WORKER_IMAGE, '');
  assert.equal(resolvedImages({ AGENTTEAMS_VERSION: 'v1.2.9' }).CLAUDECODE_WORKER_IMAGE,
    'registry.example/agentteams/agentteams-harness-claudecode:v1.2.9');
  assert.equal(resolvedImages({ AGENTTEAMS_VERSION: 'v1.2.9', AGENTTEAMS_INSTALL_CLAUDECODE_WORKER_IMAGE: 'custom.example/claude:pinned' }).CLAUDECODE_WORKER_IMAGE,
    'custom.example/claude:pinned');
});

test('promoted Harness defaults retain all explicit Worker and Manager image overrides', () => {
  const overrides = Object.fromEntries(
    [...Object.keys(harnessImages), 'MANAGER_IMAGE', 'MANAGER_QWENPAW_IMAGE', 'CLAUDECODE_WORKER_IMAGE']
      .map((name) => [`AGENTTEAMS_INSTALL_${name}`, `custom.example/${name.toLowerCase()}:pinned`]),
  );
  overrides.AGENTTEAMS_ANTIGRAVITY_IMAGE = 'custom.example/antigravity:pinned';
  overrides.AGENTTEAMS_QODER_SUBSCRIPTION_IMAGE = 'custom.example/qoder:pinned';
  const images = resolvedImages(overrides);
  for (const [name, image] of Object.entries(images)) {
    assert.equal(image, overrides[`AGENTTEAMS_INSTALL_${name}`] ?? overrides[`AGENTTEAMS_${name}`]);
  }
});

test('image preflight reads platform fields supported by each engine', () => {
  for (const engine of ['docker', 'podman']) {
    for (const arch of ['arm64', 'amd64']) {
      const result = shell(`
        AGENTTEAMS_AUTO_VERSION=1
        AGENTTEAMS_VERSION=${metadata.version}
        DOCKER_CMD=${engine}
        ${engine}() {
          [ "$1" = info ] || exit 91
          [ "$3" = '${engine === 'podman' ? '{{.Host.OS}}/{{.Host.Arch}}' : '{{.OSType}}/{{.Architecture}}'}' ] || return 92
          printf 'linux/${arch}\\n'
        }
        die() { echo "$*" >&2; exit 70; }
        _check_version_images() { printf '%s\\n' "$2"; }
        resolve_image_tags() { :; }
        ${shellFunction('_select_available_auto_version')}
        _select_available_auto_version
      `);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stdout.trim(), `linux/${arch}`);
    }
  }
});

test('preview defaults to Flash and retains explicit models during upgrade', () => {
  const preview = fs.readFileSync(new URL('../public/install-preview.sh', import.meta.url), 'utf8');
  const step = shellFunction('step_llm', preview);
  for (const language of ['zh', 'en']) {
    for (const previous of ['', 'qwen3.6-plus', 'my-model']) {
      const result = shell(`${step}
        step_llm
        echo "$AGENTTEAMS_DEFAULT_MODEL"`, {
        AGENTTEAMS_NON_INTERACTIVE: '1', AGENTTEAMS_LANGUAGE: language, AGENTTEAMS_DEFAULT_MODEL: previous,
      });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stdout.trim(), previous || 'qwen3.8-flash');
    }
  }
  for (const [language, access, previous, expected] of [
    ['zh', '1', '', 'qwen3.8-flash'], ['en', '', '', 'qwen3.8-flash'],
    ['zh', '2', '', 'qwen3.8-flash'], ['zh', '2', 'my-model', 'my-model'],
    ['zh', '1', 'qwen3.6-plus', 'qwen3.6-plus'], ['en', '', 'qwen3.6-plus', 'qwen3.6-plus'],
  ]) {
    const result = shell(`${step}
      log() { :; }
      msg() { :; }
      prompt_custom_model_params() { :; }
      prompt() { return 1; }
      step_llm <<< $'1\\n${access}\\n\\n'
      echo "$AGENTTEAMS_DEFAULT_MODEL"`, {
      AGENTTEAMS_LANGUAGE: language, AGENTTEAMS_UPGRADE: previous ? '1' : '0', AGENTTEAMS_DEFAULT_MODEL: previous,
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), expected);
  }
});

test('subscription images follow Core from v1.3.2 and preserve overrides', () => {
  const previous = resolvedImages({ AGENTTEAMS_VERSION: 'v1.3.1' });
  assert.equal(previous.ANTIGRAVITY_IMAGE, '');
  assert.equal(previous.QODER_SUBSCRIPTION_IMAGE, '');
  const current = resolvedImages({}, prepareCoreInstaller(source, 'sh', metadata.version, 'v1.3.2'));
  assert.equal(current.ANTIGRAVITY_IMAGE, 'registry.example/agentteams/agentteams-harness-antigravity:v1.3.2');
  assert.equal(current.QODER_SUBSCRIPTION_IMAGE, 'registry.example/agentteams/agentteams-harness-qoder:v1.3.2');
  const pinned = resolvedImages({ AGENTTEAMS_VERSION: 'v1.3.3', AGENTTEAMS_ANTIGRAVITY_IMAGE: 'custom:1', AGENTTEAMS_QODER_SUBSCRIPTION_IMAGE: 'custom:2' });
  assert.equal(pinned.ANTIGRAVITY_IMAGE, 'custom:1');
  assert.equal(pinned.QODER_SUBSCRIPTION_IMAGE, 'custom:2');
});
