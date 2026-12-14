import {
  UNFILTERED_QUERY,
  type GalleryQuery,
} from '../gallery-query/gallery-query';
import { filterChoices, galleryOverview, neighbours } from './overview';
import { aRow } from '../../testing/builders';

describe('galleryOverview', () => {
  const rows = [
    aRow('a', '2026-04-08', {
      tags: ['chibi'],
      characterIds: ['tigy'],
      artistIds: ['ann'],
    }),
    aRow('b', '2025-12-03', {
      tags: ['chibi', 'comic'],
      characterIds: ['tigy', 'pookie'],
      artistIds: ['ann', 'bob'],
    }),
    aRow('n', '2024-06-01', {
      nsfw: true,
      tags: ['lewd'],
      characterIds: ['tigy', 'secret'],
      artistIds: ['nsfw-artist'],
    }),
    aRow('c', '2019-01-01', {
      tags: ['sticker'],
      characterIds: ['tigy'],
      artistIds: ['bob'],
    }),
  ];

  it('Tag used only on NSFW pieces: not offered with the switch off', () => {
    const off = galleryOverview(rows, false);
    expect(off.tags.map((c) => c.value)).not.toContain('lewd');
    expect(off.characters.map((c) => c.value)).not.toContain('secret');
    expect(off.artists.map((c) => c.value)).not.toContain('nsfw-artist');
    expect(galleryOverview(rows, true).tags.map((c) => c.value)).toContain(
      'lewd',
    );
  });

  it('Timeline before scrolling: marks every year with a visible piece, newest first', () => {
    expect(galleryOverview(rows, false).years).toEqual([
      { year: 2026, count: 1 },
      { year: 2025, count: 1 },
      { year: 2019, count: 1 },
    ]);
    expect(galleryOverview(rows, true).years.map((y) => y.year)).toEqual([
      2026, 2025, 2024, 2019,
    ]);
  });

  it('counts and dates only the visible pieces', () => {
    expect(galleryOverview(rows, false)).toMatchObject({
      count: 3,
      oldest: '2019-01-01',
      newest: '2026-04-08',
    });
    expect(galleryOverview(rows, true).count).toBe(4);
  });

  it('orders choices by use, then alphabetically', () => {
    const off = galleryOverview(rows, false);
    expect(off.tags).toEqual([
      { value: 'chibi', count: 2 },
      { value: 'comic', count: 1 },
      { value: 'sticker', count: 1 },
    ]);
    expect(off.characters).toEqual([
      { value: 'tigy', count: 3 },
      { value: 'pookie', count: 1 },
    ]);
    expect(off.artists).toEqual([
      { value: 'ann', count: 2 },
      { value: 'bob', count: 2 },
    ]);
  });

  it('has no date range for an empty gallery', () => {
    expect(galleryOverview([], false)).toEqual({
      count: 0,
      years: [],
      tags: [],
      characters: [],
      artists: [],
    });
  });
});

describe('neighbours', () => {
  const rows = [
    aRow('newest', '2026-01-01'),
    aRow('current', '2025-06-01'),
    aRow('nsfw', '2025-03-01', { nsfw: true }),
    aRow('older', '2025-01-01'),
  ];

  it('Next skips an NSFW piece with the switch off', () => {
    const result = neighbours(rows, 'current', false);
    expect(result.previous?.id).toBe('newest');
    expect(result.next?.id).toBe('older');
  });

  it('includes the NSFW piece with the switch on', () => {
    expect(neighbours(rows, 'current', true).next?.id).toBe('nsfw');
  });

  it('finds the neighbours of an NSFW piece opened with the switch off', () => {
    const result = neighbours(rows, 'nsfw', false);
    expect(result.previous?.id).toBe('current');
    expect(result.next?.id).toBe('older');
  });

  it('has no previous at the newest piece and no next at the oldest', () => {
    expect(neighbours(rows, 'newest', false).previous).toBeUndefined();
    expect(neighbours(rows, 'older', false).next).toBeUndefined();
  });

  it('breaks ties on the same day by ID', () => {
    const sameDay = [
      aRow('a', '2025-01-01'),
      aRow('b', '2025-01-01'),
      aRow('c', '2025-01-01'),
    ];
    const result = neighbours(sameDay, 'b', false);
    expect(result.previous?.id).toBe('c');
    expect(result.next?.id).toBe('a');
  });

  it('is empty for a piece that is not in the gallery', () => {
    expect(neighbours(rows, 'unpublished', true)).toEqual({});
  });
});

describe('filterChoices', () => {
  const rows = [
    aRow('a', '2026-04-08', {
      tags: ['chibi', 'comic'],
      characterIds: ['tigy', 'bramble'],
      artistIds: ['ann'],
    }),
    aRow('b', '2025-12-03', {
      tags: ['comic'],
      characterIds: ['tigy'],
      artistIds: ['bob'],
    }),
    aRow('c', '2024-06-01', {
      tags: ['sticker'],
      characterIds: ['bramble'],
      artistIds: ['bob'],
    }),
    aRow('n', '2025-02-01', {
      nsfw: true,
      tags: ['comic', 'lewd'],
      characterIds: ['tigy', 'secret'],
      artistIds: ['ann'],
    }),
  ];
  const query = (change: Partial<GalleryQuery>): GalleryQuery => ({
    ...UNFILTERED_QUERY,
    ...change,
  });

  it('Choices with a filter active: counts only the matching pieces', () => {
    const choices = filterChoices(rows, query({ tags: ['comic'] }), false);
    expect(choices.characters).toEqual([
      { value: 'tigy', count: 2 },
      { value: 'bramble', count: 1 },
    ]);
    expect(choices.artists).toEqual([
      { value: 'ann', count: 1 },
      { value: 'bob', count: 1 },
    ]);
  });

  it('offers an active tag with the full match count', () => {
    const choices = filterChoices(rows, query({ tags: ['comic'] }), false);
    expect(choices.tags).toEqual([
      { value: 'comic', count: 2 },
      { value: 'chibi', count: 1 },
    ]);
  });

  it('Adding a year: years ignore the active years but keep the other filters', () => {
    const choices = filterChoices(
      rows,
      query({ characterIds: ['bramble'], years: [2026] }),
      false,
    );
    expect(choices.years).toEqual([
      { year: 2026, count: 1 },
      { year: 2024, count: 1 },
    ]);
    expect(choices.tags.map((c) => c.value)).toEqual(['chibi', 'comic']);
  });

  it('NSFW only choice with the switch off: not offered', () => {
    const off = filterChoices(rows, query({}), false);
    expect(off.characters.map((c) => c.value)).not.toContain('secret');
    expect(off.tags.map((c) => c.value)).not.toContain('lewd');
    const on = filterChoices(rows, query({}), true);
    expect(on.characters.map((c) => c.value)).toContain('secret');
    expect(on.years.map((y) => y.year)).toEqual([2026, 2025, 2024]);
  });

  it('counts the NSFW pieces matching the other filters, whether or not NSFW only is active', () => {
    const count = (change: Partial<GalleryQuery>, includeNsfw = true) =>
      filterChoices(rows, query(change), includeNsfw).nsfwCount;
    expect(count({})).toBe(1);
    expect(count({ tags: ['comic'] })).toBe(1);
    expect(count({ tags: ['comic'], isNsfwOnly: true })).toBe(1);
    expect(count({ tags: ['sticker'] })).toBe(0);
    expect(count({}, false)).toBe(0);
  });

  it('NSFW only: the choices cover only NSFW pieces', () => {
    const choices = filterChoices(rows, query({ isNsfwOnly: true }), true);
    expect(choices.tags).toEqual([
      { value: 'comic', count: 1 },
      { value: 'lewd', count: 1 },
    ]);
    expect(choices.years).toEqual([{ year: 2025, count: 1 }]);
  });
});
