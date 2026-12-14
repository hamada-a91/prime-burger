import { describe, expect, it } from 'vitest';
import { websiteConfig } from '../website.config';

const text = (locale: 'de' | 'en', part: 'imprint' | 'privacy') =>
    websiteConfig.legal[part][locale].map((s) => `${s.heading} ${s.content}`).join(' ');

describe('Impressum und Datenschutz', () => {
    it.each(['de', 'en'] as const)('nennt Inhaberin, Vertretung und USt-IdNr. (%s)', (locale) => {
        const imprint = text(locale, 'imprint');
        expect(imprint).toContain('Fadoua Amhaouach');
        expect(imprint).toContain('DE 344976249');
        expect(imprint).toContain('Große Fleischergasse 4');
    });

    it('enthält keinen Registereintrag (Einzelunternehmen)', () => {
        for (const locale of ['de', 'en'] as const) {
            expect(text(locale, 'imprint')).not.toMatch(/Registergericht|Registernummer|Register court|Register number|HRB/i);
        }
    });

    it('enthält keine offenen Platzhalter mehr', () => {
        for (const part of ['imprint', 'privacy'] as const) {
            for (const locale of ['de', 'en'] as const) {
                expect(text(locale, part)).not.toMatch(/\[[^\]]*\]/);
            }
        }
    });

    it('nennt im Datenschutz die verantwortliche Person', () => {
        expect(text('de', 'privacy')).toContain('Fadoua Amhaouach (Einzelunternehmen)');
    });
});
