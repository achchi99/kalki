#!/usr/bin/env bash
# kalki.uz — «Do'kon mahsulotlari» qatlamining HAFTALIK yangilanishi (cron: yakshanba 01:30 UTC = 06:30 Toshkent; kechasi to'liq testdan oldin).
# origin/main ning toza nusxasida (alohida worktree): Open Food Facts dumpini oqim bilan o'qiydi (tools/dokon-off-yukla.js) → qatlamni yasaydi
# (tools/dokon-yasa.js) → sifat testlari (tools/test-dokon.js) → o'zgargan bo'lsa commit + push (Cloudflare Pages deploy). Ish papkasiga TEGILMAYDI.
# Test yiqilsa yoki mahsulot soni keskin (> 20 %) kamaysa — push QILINMAYDI. Natija Telegram admin guruhiga (token: ~/infodigest-bot/.env).
# Ishlatish: bash tools/dokon-haftalik.sh [--quruq]   (--quruq: yasaydi va tekshiradi, push qilmaydi)
set -u
export PATH="$HOME/.nvm/versions/node/v22.23.2/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
REPO="${KALKI_REPO:-$HOME/projects/kalki}"; WT="${DOKON_WT:-$HOME/.kalki-dokon-wt}"; ENV="${DISK_ENV:-$HOME/infodigest-bot/.env}"
LOG="$HOME/.kalkifit-dokon.log"; LOCK="$HOME/.kalki-dokon.lock"; QURUQ=0; [ "${1:-}" = "--quruq" ] && QURUQ=1
exec 9>"$LOCK"; flock -n 9 || { echo "$(date '+%F %T') dokon-haftalik: boshqa nusxa yuryapti"; exit 0; }
envget() { grep -E "^$1=" "$ENV" 2>/dev/null | tail -1 | cut -d= -f2- | sed -e 's/^["'\'']//' -e 's/["'\'']$//'; }
yubor() { local TOKEN CHAT; TOKEN=$(envget BOT_TOKEN); CHAT=$(envget DIGEST_ADMIN_GROUP_ID); [ -n "$TOKEN" ] && [ -n "$CHAT" ] || return 1
  curl -s -o /dev/null --max-time 20 "https://api.telegram.org/bot${TOKEN}/sendMessage" --data-urlencode "chat_id=${CHAT}" --data-urlencode "text=$1"; }
tozala() { git -C "$REPO" worktree remove --force "$WT" >/dev/null 2>&1; rm -rf "$WT"; git -C "$REPO" worktree prune >/dev/null 2>&1; }
trap tozala EXIT
echo "=== $(date '+%F %T')" >> "$LOG"
git -C "$REPO" fetch -q origin main 2>>"$LOG" || { yubor "❌ Do'kon qatlami: git fetch xato"; exit 1; }
tozala; git -C "$REPO" worktree add -q -B dokon-haftalik "$WT" origin/main 2>>"$LOG" || { yubor "❌ Do'kon qatlami: worktree yaratilmadi"; exit 1; }
cd "$WT" || exit 1
ESKI=$(node -e 'try{console.log(require("./data/dokon/idx.json").n)}catch(e){console.log(0)}')
node tools/dokon-off-yukla.js >> "$LOG" 2>&1 || { yubor "❌ Do'kon qatlami: OFF dumpi o'qilmadi (log: $LOG)"; exit 1; }
node tools/dokon-yasa.js >> "$LOG" 2>&1 || { yubor "❌ Do'kon qatlami: yasash xato (log: $LOG)"; exit 1; }
YANGI=$(node -e 'console.log(require("./data/dokon/idx.json").n)')
if [ "$ESKI" -gt 0 ] && [ $((YANGI * 100)) -lt $((ESKI * 80)) ]; then yubor "⚠️ Do'kon qatlami: mahsulot soni keskin kamaydi ($ESKI → $YANGI) — push qilinmadi"; exit 1; fi
node tools/test-dokon.js >> "$LOG" 2>&1 || { yubor "❌ Do'kon qatlami: sifat testi yiqildi — push qilinmadi (log: $LOG)"; exit 1; }
git add -A data/dokon
if git diff --cached --quiet; then echo "o'zgarish yo'q" >> "$LOG"; exit 0; fi
if [ $QURUQ = 1 ]; then echo "quruq: $ESKI → $YANGI" | tee -a "$LOG"; exit 0; fi
git -c user.name="KalkiFit bot" -c user.email="bot@kalki.uz" commit -q -m "data: do'kon mahsulotlari qatlami haftalik yangilandi (Open Food Facts, $ESKI → $YANGI)" >> "$LOG" 2>&1
git push -q origin HEAD:main >> "$LOG" 2>&1 || { yubor "❌ Do'kon qatlami: push xato (main o'zgargan?) — keyingi hafta qayta uriniladi"; exit 1; }
yubor "✅ Do'kon mahsulotlari yangilandi: $ESKI → $YANGI (Open Food Facts, $(date +%F))."
