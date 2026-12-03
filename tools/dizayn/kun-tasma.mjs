// v123: Bugun kun tasmasi — dushanba…yakshanba (Tahlil haftasi bilan bir xil). Testlar «kecha»ni katak tartibi bilan emas, SANA bilan tanlaydi:
//   kunOrqaga(p, n) — bugundan n kun oldingi kunni bosadi (kerak bo'lsa ‹ bilan oldingi haftaga o'tadi; dushanba kuni ham ishlaydi).
export async function kunOrqaga(p, n) {
  const d = await p.evaluate((k) => { const D = window.KalkiFit.dates; return D.addDays(D.today(), -k); }, n);
  for (let i = 0; i < 6 && !(await p.locator('.sl-week7 [data-d="' + d + '"]').count()); i++) { await p.click('[data-act=wkprev]'); await p.waitForTimeout(350); }
  await p.click('.sl-week7 [data-d="' + d + '"]');
}
