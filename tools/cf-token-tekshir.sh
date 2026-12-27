#!/usr/bin/env bash
# kalki.uz — Cloudflare ACCOUNT token salomatligi (cron: har kuni 04:00 UTC = 09:00 Toshkent).
# Token ~/.cf-token (Account API token, muddatsiz): /accounts/{id}/tokens/verify (+ D1 ga bitta o'qish). Ishlamasa — Telegram admin guruhiga ogohlantirish,
# KUNIGA 1 MARTADAN KO'P EMAS (~/.cf-token-ogoh.stamp = oxirgi ogohlantirish sanasi). Token hech qayerda chop etilmaydi / logga yozilmaydi (faqat HTTP/xato kodi).
# Token, chat_id skript ichida YO'Q: ~/infodigest-bot/.env (BOT_TOKEN, DIGEST_ADMIN_GROUP_ID). Ishlatish: bash tools/cf-token-tekshir.sh [--sinov]  (--sinov: Telegram'ga sinov xabari)
set -u
export PATH="$HOME/.nvm/versions/node/v22.23.2/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
ACC="${CF_ACCOUNT_ID:-bf90d092fb22440ba355ad117ed4291a}"; DB="${CF_D1_ID:-8da68cf2-2f3a-4dd7-bb81-bccc3f8f13bf}"
TOKF="${CF_TOKEN_FILE:-$HOME/.cf-token}"; ENV="${DISK_ENV:-$HOME/infodigest-bot/.env}"; STAMP="${CF_OGOH_STAMP:-$HOME/.cf-token-ogoh.stamp}"; LOG="$HOME/.cf-token-tekshir.log"
envget() { grep -E "^$1=" "$ENV" 2>/dev/null | tail -1 | cut -d= -f2- | sed -e 's/^["'\'']//' -e 's/["'\'']$//'; }
yubor() { if [ -n "${CF_QURUQ:-}" ]; then echo "[quruq] Telegram: $1"; return 0; fi; local TOKEN CHAT code; TOKEN=$(envget BOT_TOKEN); CHAT=$(envget DIGEST_ADMIN_GROUP_ID); [ -n "$TOKEN" ] && [ -n "$CHAT" ] || { echo "$(date -u '+%F %T') Telegram token/chat topilmadi" >> "$LOG"; return 1; }
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "https://api.telegram.org/bot${TOKEN}/sendMessage" --data-urlencode "chat_id=${CHAT}" --data-urlencode "text=$1"); [ "$code" = 200 ] || { echo "$(date -u '+%F %T') Telegram HTTP $code" >> "$LOG"; return 1; }; }
if [ "${1:-}" = "--sinov" ]; then yubor "[SINOV] Cloudflare token tekshiruvi xabari ishlayapti ($(hostname -s), $(date +%F\ %H:%M))." && echo yuborildi; exit $?; fi
SABAB=""
if [ ! -s "$TOKF" ]; then SABAB="~/.cf-token fayli yo'q yoki bo'sh"
else
  TOK=$(tr -d ' \t\r\n' < "$TOKF")
  R=$(curl -s --max-time 25 -w '\n%{http_code}' -H "Authorization: Bearer $TOK" "https://api.cloudflare.com/client/v4/accounts/$ACC/tokens/verify" 2>/dev/null); CODE=${R##*$'\n'}; BODY=${R%$'\n'*}
  OKV=$(printf '%s' "$BODY" | python3 -c 'import sys,json
try:
  j=json.load(sys.stdin); r=j.get("result") or {}; e=(j.get("errors") or [{}])[0].get("code","")
  print(("ok" if j.get("success") and r.get("status")=="active" else "xato:%s" % e), r.get("expires_on",""))
except Exception: print("xato:json","")' 2>/dev/null)
  ST=${OKV%% *}; EXP=${OKV#* }
  if [ "$CODE" = "000" ]; then echo "$(date -u '+%F %T') tarmoq yo'q (curl) — ogohlantirilmadi" >> "$LOG"; exit 0; fi          # Cloudflare/tarmoq vaqtincha — soxta ogohlantirish bo'lmasin
  if [ "$ST" != "ok" ]; then SABAB="token amal qilmaydi (HTTP $CODE, ${ST#xato:} — masalan 1000/7403: muddati tugagan yoki huquq yo'q)"
  else
    SQ=$(curl -s --max-time 25 -o /dev/null -w '%{http_code}' -X POST -H "Authorization: Bearer $TOK" -H "Content-Type: application/json" "https://api.cloudflare.com/client/v4/accounts/$ACC/d1/database/$DB/query" --data '{"sql":"SELECT 1"}')
    [ "$SQ" = "200" ] || SABAB="token amal qiladi, lekin D1 ga o'qish xato (HTTP $SQ) — D1 huquqini tekshiring"
    if [ -z "$SABAB" ] && [ -n "$EXP" ]; then D=$(( ($(date -d "$EXP" +%s 2>/dev/null || echo 0) - $(date +%s)) / 86400 )); [ "$D" -gt 0 ] && [ "$D" -le 7 ] && SABAB="token $D kundan keyin tugaydi ($EXP)"; fi
  fi
  unset TOK
fi
if [ -z "$SABAB" ]; then echo "$(date -u '+%F %T') OK" >> "$LOG"; rm -f "$STAMP"; exit 0; fi          # sog'lom — keyingi muammo yana ogohlantiradi
BUGUN=$(date +%F); echo "$(date -u '+%F %T') MUAMMO: $SABAB" >> "$LOG"
[ "$(cat "$STAMP" 2>/dev/null)" = "$BUGUN" ] && exit 0          # bugun allaqachon ogohlantirilgan
yubor "⚠️ KalkiFood: Cloudflare token muammosi — $SABAB. Push eslatmalari, zaxira muddati va haftalik xulosa shu tokenga bog'liq. Yangilang: ~/.cf-token (Account API token: D1 Edit, Pages Edit, KV Edit)." && echo "$BUGUN" > "$STAMP"
