import { existsSync } from 'node:fs';

export function watchDownload(platform: 'watchOS' | 'wearOS') {
  const suffix = platform === 'watchOS' ? 'watchos-unsigned.zip' : 'wearos.apk';
  const file = 'AgentTeams-v0.0.1-preview-' + suffix;
  const local = '/downloads/v0.0.1-preview/' + file;
  return existsSync('public' + local)
    ? local
    : 'https://github.com/agentteams-group/agentteams-app-client/releases/download/v0.0.2/' + file;
}
