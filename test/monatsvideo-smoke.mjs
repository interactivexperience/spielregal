// Smoke-Test Monatsvideo-Helfer: Datumsauslese (EXIF/MP4), Sortierung, Ausgaben,
// und Datenschutz: es darf KEINE Netzwerkanfrage geben.
// Fixtures: FIX=<ordner mit a.jpg (3.12.), b.jpg (1.12.), c.mp4 (2.12.)> node test/monatsvideo-smoke.mjs
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import path from 'path';
const FIX = process.env.FIX;
const page_url = 'file://' + path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../monatsvideo/index.html');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage();
const reqs = [], errs = [];
p.on('request', r => { if (!/^(file|blob|data):/.test(r.url())) reqs.push(r.url()); });
p.on('pageerror', e => errs.push(String(e)));
p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto(page_url);
await p.setInputFiles('#pick', ['a.jpg', 'b.jpg'].map(f => path.join(FIX, f)));
await p.setInputFiles('#pickV', [path.join(FIX, process.env.VID || 'c.mp4')]);
await p.waitForSelector('#list .t');
const labs = await p.$$eval('.t .d', e => e.map(x => x.textContent.trim().replace(/ ⚠$/,'')));
const srcs = await p.$$eval('.t', e => e.map(x => x.querySelector('.w') ? '⚠' : '✓'));
const fail = [];
if (labs.join() !== 'DEZ 1,DEZ 2,DEZ 3') fail.push('Reihenfolge/Datum: ' + labs);
if (srcs.join() !== '✓,✓,✓') fail.push('Quelle: ' + srcs);
// Schnitt-Dialog: Startpunkt des Videos verschieben
await p.locator('.t .cut', { hasText: '✂' }).first().click(); await p.waitForSelector('#cutBox:not([hidden])');
await p.waitForFunction(() => +document.getElementById('cutR').max > 0);
await p.evaluate(() => { const r = document.getElementById('cutR'); r.value = 2; r.dispatchEvent(new Event('input')); });
await p.click('#cutOk');
const st = await p.evaluate(() => items.find(i => i.vid).start);
if (st !== 2) fail.push('Start nicht gespeichert: ' + st);
// Kurztext: bei 1 s max. 3 Wörter
await p.locator('.t .btns button', { hasText: 'Aa' }).first().click();
await p.fill('#txtIn', 'Wir waren heute am See'); await p.click('#txtOk');
const cap = await p.evaluate(() => items[0].cap);
if (cap !== 'Wir waren heute') fail.push('Kurztext nicht auf 3 Wörter begrenzt: ' + cap);
await p.evaluate(() => { document.getElementById('bTxt').click(); document.getElementById('bPng').click(); });
await p.waitForFunction(() => document.querySelectorAll('#outs .out').length >= 2, null, { timeout: 20000 });
await p.click('#bFin');
await p.waitForFunction(() => document.querySelectorAll('#outs .out').length >= 3, null, { timeout: 30000 });
if (process.env.OUT) { const [d] = await Promise.all([p.waitForEvent('download'), p.locator('#outs .out button').first().click()]); await d.saveAs(process.env.OUT); }
const outs = await p.$$eval('#outs .out', e => e.map(x => x.textContent.trim().replace(/ ⚠$/,'')));
if (outs.length !== 3 || outs.some(o => /\b0 KB/.test(o))) fail.push('Ausgaben: ' + outs);
if (await p.isVisible('#bCancel')) fail.push('Abbrechen sichtbar');
// Netzwerk-Sperre per CSP: fetch muss scheitern
const net = await p.evaluate(() => fetch('https://example.com').then(() => 'offen', () => 'gesperrt'));
if (net !== 'gesperrt') fail.push('fetch nicht gesperrt');
if (reqs.length) fail.push('Netzwerkanfragen: ' + reqs);
if (errs.some(e => !/Content Security Policy|Failed to fetch|example\.com/.test(e))) fail.push('Fehler: ' + errs);
await b.close();
if (fail.length) { console.error('FAIL\n' + fail.join('\n')); process.exit(1); }
console.log('OK —', labs.join(' | '), '|', outs.map(o => o.slice(-40)).join(' ; '));
