// Smoke-Test Monatsvideo-Helfer: Datumsauslese (EXIF/MP4), Sortierung, Ausgaben,
// und Datenschutz: es darf KEINE Netzwerkanfrage geben.
// Fixtures: FIX=<ordner mit a.jpg (3.12.), b.jpg (1.12.), c.mp4 (2.12.)> node test/monatsvideo-smoke.mjs
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import path from 'path';
const FIX = process.env.FIX;
const page_url = 'file://' + path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../monatsvideo/index.html');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const p = await b.newPage();
const reqs = [], errs = [];
p.on('request', r => { if (!/^(file|blob|data):/.test(r.url())) reqs.push(r.url()); });
p.on('pageerror', e => errs.push(String(e)));
p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto(page_url);
await p.setInputFiles('#pick', ['a.jpg', 'b.jpg', 'c.mp4'].map(f => path.join(FIX, f)));
await p.waitForSelector('#list .t');
const labs = await p.$$eval('.t .d', e => e.map(x => x.textContent.trim().replace(/ ⚠$/,'')));
const srcs = await p.$$eval('.t', e => e.map(x => x.querySelector('.w') ? '⚠' : '✓'));
const fail = [];
if (labs.join() !== 'DEZ 1,DEZ 2,DEZ 3') fail.push('Reihenfolge/Datum: ' + labs);
if (srcs.join() !== '✓,✓,✓') fail.push('Quelle: ' + srcs);
await p.click('#bTxt'); await p.click('#bPng');
await p.click('#bVid');
await p.waitForFunction(() => document.querySelectorAll('#outs .out').length >= 3, null, { timeout: 20000 });
const outs = await p.$$eval('#outs .out', e => e.map(x => x.textContent.trim().replace(/ ⚠$/,'')));
if (outs.length !== 3 || outs.some(o => /\b0 KB/.test(o))) fail.push('Ausgaben: ' + outs);
// Netzwerk-Sperre per CSP: fetch muss scheitern
const net = await p.evaluate(() => fetch('https://example.com').then(() => 'offen', () => 'gesperrt'));
if (net !== 'gesperrt') fail.push('fetch nicht gesperrt');
if (reqs.length) fail.push('Netzwerkanfragen: ' + reqs);
if (errs.some(e => !/Content Security Policy|Failed to fetch|example\.com/.test(e))) fail.push('Fehler: ' + errs);
await b.close();
if (fail.length) { console.error('FAIL\n' + fail.join('\n')); process.exit(1); }
console.log('OK —', labs.join(' | '), '|', outs.map(o => o.slice(-40)).join(' ; '));
