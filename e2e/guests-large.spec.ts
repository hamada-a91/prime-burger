import { test, expect } from '@playwright/test';

test('Reservierung: Gästezahl ist frei wählbar bis 50', async ({ page }) => {
    // Das Backend begrenzt Reservierungen auf 3 pro Minute und IP. Damit die Testsuite nicht
    // dagegen läuft (und keine echten Anfragen anlegt), wird der POST abgefangen. Die
    // serverseitige Grenze prüft backend/tests/Feature/ReservationTest.php.
    let sentGuests: number | undefined;
    await page.route('**/api/reservations', async (route) => {
        sentGuests = route.request().postDataJSON().guests;
        await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ success: true, message: 'ok' }) });
    });

    await page.goto('/de/reservieren');
    const guests = page.getByLabel('Anzahl Gäste');
    await expect(guests).toHaveValue('2');

    // 51 wird abgelehnt, die Fehlermeldung erscheint direkt am Feld
    await guests.fill('51');
    await page.getByLabel('Ihr Name').click();
    await expect(page.locator('#field-guests-error')).toContainText('1 bis 50');

    // 24 Gäste gehen durch
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    await page.getByLabel('Ihr Name').fill('Geburtstagsgruppe');
    await page.getByLabel('E-Mail').fill('gruppe@example.com');
    await page.getByLabel('Telefon').fill('0341 123456');
    await guests.fill('24');
    await page.getByLabel('Datum').fill(tomorrow);
    await page.getByLabel('Uhrzeit').selectOption('18:30');

    // Direkt aus dem Zahlenfeld heraus senden: ein Fehler beim Verlassen darf den Button nicht verschieben.
    await guests.fill('51');
    await page.getByRole('button', { name: 'Anfrage senden' }).click();
    await expect(page.locator('#field-guests-error')).toContainText('1 bis 50');
    await expect(page.getByRole('button', { name: 'Anfrage senden' })).toBeVisible();

    await guests.fill('24');
    await page.getByRole('button', { name: 'Anfrage senden' }).click();
    await expect(page.getByRole('heading', { name: /Vielen Dank/ })).toBeVisible();
    expect(sentGuests).toBe(24);
});
