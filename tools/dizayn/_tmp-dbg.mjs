import { server, brauzerlar, open, seed } from './sigmaslik-yadro.mjs';
const { srv, BASE } = await server(); const B = await brauzerlar();
const p = await open(B.chromium, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 500 });
await p.click('#mainAdd'); await p.waitForSelector('#fdQ');
for (const q of ['холодец из свинины','заливное из индейки','куриные сердечки жареные','фуагра','холодец рыбный','холодец и чай']) { await p.fill('#fdQ', q); await p.waitForTimeout(900);
console.log(q, '=>', JSON.stringify(await p.evaluate(() => [...document.getElementById('fdRes').children].map((e) => e.className.split(' ')[0] + ':' + e.innerText.replace(/\s+/g,' ').slice(0,28))))); }
await B.chromium.close(); srv.close();
