#!/usr/bin/env bash
# kalki.uz — cron loglarini aylantirish (cron: har kuni 00:10 UTC). ~/.kalkifit-*.log va ~/.cf-token-*.log: bo'sh bo'lmasa kunlik
# <nom>.<sana>.gz ga ko'chiriladi (cron har safar faylni qayta ochadi — mv xavfsiz), 14 kundan eskilar o'chiriladi. Ma'lumot/kalitlarga tegmaydi.
set -u
D=$(date -d yesterday +%F 2>/dev/null || date +%F); KUN="${LOG_SAQLASH:-14}"
for f in "$HOME"/.kalkifit-eslatma.log "$HOME"/.kalkifit-push.log "$HOME"/.kalkifit-zaxira-muddat.log "$HOME"/.kalkifit-dokon.log "$HOME"/.kalkifit-qidiruv.log "$HOME"/.kalkifit-taom-xabar.log "$HOME"/.cf-token-tekshir.log; do
  [ -s "$f" ] || continue
  a="$f.$D.gz"; [ -e "$a" ] && a="$f.$D.$(date +%H%M).gz"
  mv "$f" "$f.tmp-aylan" 2>/dev/null && gzip -c "$f.tmp-aylan" > "$a" && rm -f "$f.tmp-aylan"
done
find "$HOME" -maxdepth 1 \( -name '.kalkifit-*.log.*.gz' -o -name '.cf-token-*.log.*.gz' \) -mtime +"$KUN" -delete 2>/dev/null
