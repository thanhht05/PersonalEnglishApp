import { describe, expect, it } from 'vitest';
import { pickBestUsVoice } from './speechService';

describe('pickBestUsVoice (US English voice ranking)', () => {
  it('filters out iOS novelty voices and picks Samantha on iPhone', () => {
    const iosVoices = [
      { name: 'Albert', lang: 'en-US' },
      { name: 'Bad News', lang: 'en-US' },
      { name: 'Bells', lang: 'en-US' },
      { name: 'Samantha', lang: 'en-US' },
      { name: 'Zarvox', lang: 'en-US' },
    ];

    expect(pickBestUsVoice(iosVoices)?.name).toBe('Samantha');
  });

  it('prefers Microsoft Aria Natural or Google US English over Microsoft David', () => {
    const desktopVoices = [
      { name: 'Microsoft David - English (United States)', lang: 'en-US' },
      { name: 'Google US English', lang: 'en-US' },
      { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US' },
    ];

    expect(pickBestUsVoice(desktopVoices)?.name).toContain('Microsoft Aria');
  });
});
