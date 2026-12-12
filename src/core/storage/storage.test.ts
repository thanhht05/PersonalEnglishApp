import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { IndexedDbAdapter } from './indexedDbAdapter';

function createTestAdapter() {
  return new IndexedDbAdapter(`teo_test_${crypto.randomUUID()}`);
}

describe('IndexedDbAdapter (Module 2 Data Layer)', () => {
  it('supports CRUD for folders and computes stats accurately', async () => {
    const adapter = createTestAdapter();
    const folder = await adapter.createFolder({
      name: 'Giao tiếp',
      icon: 'message-circle',
      color: '#4F46E5',
    });

    expect(folder.id).toBeTruthy();
    expect(folder.name).toBe('Giao tiếp');

    const renamed = await adapter.updateFolder(folder.id, { name: 'Giao tiếp hằng ngày' });
    expect(renamed.name).toBe('Giao tiếp hằng ngày');

    // Add 2 words: 1 due immediately (new), 1 mastered & scheduled in the future
    await adapter.createWord({
      folder_id: folder.id,
      term: 'resilient',
      meaning: 'kiên cường',
      ipa: '/rɪˈzɪl.jənt/',
      example: 'She is very resilient in tough times.',
      image_url: 'https://example.com/resilient.jpg',
    });

    const word2 = await adapter.createWord({
      folder_id: folder.id,
      term: 'serene',
      meaning: 'thanh bình',
      ipa: '/səˈriːn/',
      example: 'The lake looks serene at dawn.',
      image_url: 'https://example.com/serene.jpg',
    });

    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    await adapter.updateWord(word2.id, {
      status: 'mastered',
      next_review_at: nextWeek,
      interval_days: 7,
      repetitions: 3,
    });

    const stats = await adapter.listFoldersWithStats();
    expect(stats).toHaveLength(1);
    expect(stats[0].total_words).toBe(2);
    expect(stats[0].mastered_words).toBe(1);
    expect(stats[0].due_words).toBe(1);

    const dueWords = await adapter.listDueWords(folder.id);
    expect(dueWords).toHaveLength(1);
    expect(dueWords[0].term).toBe('resilient');
  });

  it('rejects creating a word missing any mandatory field (term, meaning, ipa, example, image)', async () => {
    const adapter = createTestAdapter();
    const folder = await adapter.createFolder({ name: 'IELTS' });

    await expect(
      adapter.createWord({
        folder_id: folder.id,
        term: 'ubiquitous',
        meaning: 'phổ biến khắp nơi',
        ipa: '',
        example: 'Smartphones are ubiquitous today.',
        image_url: 'https://example.com/img.jpg',
      })
    ).rejects.toThrow(/Phiên âm IPA/);

    await expect(
      adapter.createWord({
        folder_id: folder.id,
        term: 'ubiquitous',
        meaning: 'phổ biến khắp nơi',
        ipa: '/juːˈbɪk.wɪ.təs/',
        example: 'Smartphones are ubiquitous today.',
        image_url: '   ',
      })
    ).rejects.toThrow(/Hình ảnh minh họa/);
  });

  it('cascades deletion of words and review logs when deleting a folder', async () => {
    const adapter = createTestAdapter();
    const folder = await adapter.createFolder({ name: 'Tạm thời' });
    const word = await adapter.createWord({
      folder_id: folder.id,
      term: 'ephemeral',
      meaning: 'phù du, ngắn ngủi',
      ipa: '/ɪˈfem.ər.əl/',
      example: 'Fame is often ephemeral.',
      image_url: 'https://example.com/ephemeral.jpg',
    });

    await adapter.createReviewLog(word.id, 'good');
    expect(await adapter.listReviewLogs()).toHaveLength(1);

    await adapter.deleteFolder(folder.id);

    expect(await adapter.getFolderById(folder.id)).toBeNull();
    expect(await adapter.listWordsByFolder(folder.id)).toHaveLength(0);
    expect(await adapter.listReviewLogs()).toHaveLength(0);
  });
});
