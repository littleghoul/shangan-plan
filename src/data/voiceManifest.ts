export type HqVoiceCue =
  | 'deploy_dam'
  | 'deploy_valley'
  | 'deploy_space'
  | 'low_armor'
  | 'loot_gold'
  | 'loot_red'
  | 'extract_ready'
  | 'extract_ok'
  | 'mia'
  | 'airdrop_gold'
  | 'airdrop_red';

export type OperatorVoiceCue = 'select' | 'skill' | 'combo' | 'miss' | 'upgrade' | 'extract_ok';

export const HQ_VOICE_FILES: Record<HqVoiceCue, string> = {
  deploy_dam: './assets/voice/hq/deploy_dam.mp3',
  deploy_valley: './assets/voice/hq/deploy_valley.mp3',
  deploy_space: './assets/voice/hq/deploy_space.mp3',
  low_armor: './assets/voice/hq/low_armor.mp3',
  loot_gold: './assets/voice/hq/loot_gold.mp3',
  loot_red: './assets/voice/hq/loot_red.mp3',
  extract_ready: './assets/voice/hq/extract_ready.mp3',
  extract_ok: './assets/voice/hq/extract_ok.mp3',
  mia: './assets/voice/hq/mia.mp3',
  airdrop_gold: './assets/voice/hq/airdrop_gold.mp3',
  airdrop_red: './assets/voice/hq/airdrop_red.mp3'
};

export const SKIN_VOICE_OVERRIDES: Record<string, Partial<Record<OperatorVoiceCue, string>>> = {
  skin_yanyu_nightflight: {
    select: './assets/voice/liyou/nightflight/select.mp3',
    skill: './assets/voice/liyou/nightflight/skill.mp3',
    extract_ok: './assets/voice/liyou/nightflight/extract_ok.mp3'
  }
};

export function resolveOperatorVoiceUrl(
  operatorId: string,
  cue: OperatorVoiceCue,
  equippedSkinId?: string | null
): string | null {
  if (operatorId === 'op-01' && equippedSkinId) {
    const skinOverride = SKIN_VOICE_OVERRIDES[equippedSkinId]?.[cue];
    if (skinOverride) return skinOverride;
  }
  if (cue === 'extract_ok') {
    return null; // Default extraction uses HQ voice unless skin has a dedicated line
  }
  if (operatorId === 'op-01') return `./assets/voice/liyou/${cue}.mp3`;
  return `./assets/voice/${operatorId}/${cue}.mp3`;
}

export function getDeployVoiceCueForZone(zoneId: string): HqVoiceCue {
  if (zoneId === 'layali-grove') return 'deploy_valley';
  if (zoneId === 'space-city') return 'deploy_space';
  return 'deploy_dam';
}
