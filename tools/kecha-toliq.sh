#!/usr/bin/env bash
# kalki.uz — HAR KECHA to'liq test (cron: 03:00). origin/main ning TOZA nusxasida (alohida worktree) `node tools/testlar.js toliq` yurgizadi
# va natijani Telegram admin guruhiga yuboradi (✅ / ❌ + yiqilgan testlar + vaqt). Ish papkasiga (~/projects/kalki) TEGILMAYDI.
# Token va chat_id skript ichida YO'Q: ~/infodigest-bot/.env dan o'qiladi (BOT_TOKEN, DIGEST_ADMIN_GROUP_ID) — disk-ogohlantir.sh bilan bir xil.
# Ishlatish: bash tools/kecha-toliq.sh [--sinov]   (--sinov: testlarni yurgizmasdan, faqat Telegram xabarini yuborib ko'radi)
# Natija: ~/test-kecha/<sana>.log (oxirgi 14 kun saqlanadi).
set -u
# cron muhiti minimal: node (nvm), systemd --user (har ish alohida cgroup'da CPU o'lchanadi) va HOME
export PATH="$HOME/.nvm/versions/node/v22.23.2/bin:/usr/local/bin:/usr/bin:/bin:$PATH"; [ -d "/run/user/$(id -u)" ] && export XDG_RUNTIME_DIR="/run/user/$(id -u)"
REPO="${KALKI_REPO:-$HOME/projects/kalki}"; WT="${KECHA_WT:-$HOME/.kalki-kecha-wt}"; ENV="${DISK_ENV:-$HOME/infodigest-bot/.env}"
LOGD="$HOME/test-kecha"; mkdir -p "$LOGD"; LOG="$LOGD/$(date +%F).log"; LOCK="$HOME/.kalki-kecha.lock"
SINOV=0; [ "${1:-}" = "--sinov" ] && SINOV=1
exec 9>"$LOCK"; flock -n 9 || { echo "$(date '+%F %T') kecha-toliq: boshqa nusxa yuryapti — chiqildi"; exit 0; }
envget() { grep -E "^$1=" "$ENV" 2>/dev/null | tail -1 | cut -d= -f2- | sed -e 's/^["'\'']//' -e 's/["'\'']$//'; }
yubor() {   # $1 — matn
  local TOKEN CHAT code; TOKEN=$(envget BOT_TOKEN); CHAT=$(envget DIGEST_ADMIN_GROUP_ID)
  [ -n "$TOKEN" ] && [ -n "$CHAT" ] || { echo "kecha-toliq: token/chat topilmadi ($ENV)" >&2; return 1; }
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "https://api.telegram.org/bot${TOKEN}/sendMessage" --data-urlencode "chat_id=${CHAT}" --data-urlencode "text=$1")
  [ "$code" = 200 ] || { echo "kecha-toliq: Telegram HTTP $code" >&2; return 1; }
}
tozala() { git -C "$REPO" worktree remove --force "$WT" >/dev/null 2>&1; rm -rf "$WT"; git -C "$REPO" worktree prune >/dev/null 2>&1; }
trap tozala EXIT
find "$LOGD" -name '*.log' -mtime +14 -delete 2>/dev/null
if [ $SINOV = 1 ]; then yubor "[SINOV] Kechasi to'liq test xabari ishlayapti ($(hostname -s), $(date +%F\ %H:%M))." && echo "yuborildi"; exit $?; fi

# 1. tayyorgarlik: /tmp (RAM) tozalash, osilib qolgan brauzerlar, toza nusxa
bash "$REPO/tools/disk-tozala.sh" --tmp >/dev/null 2>&1
if pgrep -f "[n]ode tools/testlar.js" >/dev/null; then yubor "⚠️ Kechasi to'liq test o'tkazib yuborildi: boshqa test runner yuryapti ($(date +%F\ %H:%M))."; exit 0; fi
git -C "$REPO" fetch -q origin main 2>>"$LOG" || { yubor "❌ Kechasi to'liq test: git fetch xato (tarmoq?)"; exit 1; }
tozala; git -C "$REPO" worktree add -q --detach "$WT" origin/main 2>>"$LOG" || { yubor "❌ Kechasi to'liq test: worktree yaratilmadi"; exit 1; }
ln -s "$REPO/node_modules" "$WT/node_modules"
COMMIT=$(git -C "$WT" log -1 --format='%h %s' | cut -c1-90)
T0=$(date +%s)

# 2. to'liq to'plam (55 daqiqalik qattiq chegara — runner o'zi ham har ishni 55 daqiqada o'ldiradi)
( cd "$WT" && timeout 3600 node tools/testlar.js toliq ) > "$LOG" 2>&1; RC=$?
DUR=$(( ($(date +%s) - T0) / 60 ))

# 3. natija → Telegram
JAMI=$(grep -E "^Tanlangan testlar" "$LOG" | sed -E 's/^Tanlangan testlar \(([0-9]+)\).*/\1/')
WALL=$(grep -E "^Jami devor vaqti" "$LOG" | sed -E 's/^Jami devor vaqti: ([0-9.]+) daqiqa.*/\1/')
YIQ=$(grep -E "^Yiqilgan:" "$LOG" | sed 's/^Yiqilgan: //')
FLAKY=$(grep -E "^OK\* " "$LOG" | sed -E 's/^OK\* [^:]*: (.*)  — sababini tekshiring.*/\1/' | head -1)
if [ $RC -eq 0 ]; then
  MSG="✅ Kechasi test:toliq o'tdi — ${JAMI:-?} test, ${WALL:-$DUR} daqiqa
${COMMIT}"; [ -n "$FLAKY" ] && MSG="$MSG
⚠️ Beqaror (OK*): ${FLAKY}"
else
  XATO=$(grep -E "^(\[[0-9:]+\] )?✘ " "$LOG" | sed -E 's/^\[[0-9:]+\] //; s/ +[0-9.]+s.*//' | sort -u | head -8 | tr '\n' ';')
  MSG="❌ Kechasi test:toliq YIQILDI (kod ${RC}) — ${DUR} daqiqa
${COMMIT}
Yiqilgan: ${YIQ:-${XATO:-nomalum}}
Log: ${LOG}"
fi
yubor "$MSG" || echo "kecha-toliq: xabar yuborilmadi: $MSG"
echo "$(date '+%F %T') kecha-toliq: rc=$RC ${DUR} daqiqa — ${YIQ:-hammasi otdi}"
exit $RC
