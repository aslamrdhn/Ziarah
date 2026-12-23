import { describe, it, expect } from 'vitest';
import {
  cleanStoryExcerpt,
  buildStoryShareText,
  buildStoryWhatsAppUrl,
  buildStoryFilename,
} from '../storyCardGenerator';

describe('storyCardGenerator', () => {
  it('strips markers, markdown, and leading numbered section headings from excerpt', () => {
    const raw =
      '1. Akar Nasab, Kelahiran & Latar Keluarga\n\n**Habib Anis** lahir di Garut pada 5 Mei 1928.<!--more--> Beliau *dikenang* ramah kepada setiap tamu.';
    const cleaned = cleanStoryExcerpt(raw, 200);
    expect(cleaned).not.toContain('1. Akar Nasab');
    expect(cleaned).not.toContain('<!--more-->');
    expect(cleaned).not.toContain('**');
    expect(cleaned).toContain('Habib Anis lahir di Garut pada 5 Mei 1928.');
  });

  it('truncates long excerpts cleanly at word boundaries', () => {
    const longText = 'Kisah keteladanan ulama Nusantara '.repeat(20);
    const cleaned = cleanStoryExcerpt(longText, 90);
    expect(cleaned.endsWith('...')).toBe(true);
    expect(cleaned.length).toBeLessThanOrEqual(93);
  });

  it('builds tauhid-safe WhatsApp share URLs and safe PNG filenames without PII', () => {
    const payload = {
      variant: 'barokah_doa' as const,
      title: 'Habib Ali Kwitang',
      subtitle: 'Jakarta Pusat, DKI Jakarta',
      pagePath: '/situs/habib-ali-kwitang',
    };
    const text = buildStoryShareText(payload, 'https://ziarahnusantara.my.id');
    expect(text).toContain('Habib Ali Kwitang');
    expect(text).toContain('https://ziarahnusantara.my.id/situs/habib-ali-kwitang');
    expect(text).toContain('Allah SWT');

    const waUrl = buildStoryWhatsAppUrl(payload, 'https://ziarahnusantara.my.id');
    expect(waUrl.startsWith('https://wa.me/?text=')).toBe(true);

    expect(buildStoryFilename(payload)).toBe(
      'ziarah-nusantara-barokah-doa-habib-ali-kwitang.png'
    );
    expect(
      buildStoryFilename({
        variant: 'karomah',
        title: 'Sunan Kalijaga (Kadilangu)',
      })
    ).toBe('ziarah-nusantara-karomah-sunan-kalijaga-kadilangu.png');
  });
});
