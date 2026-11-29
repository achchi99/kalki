#!/usr/bin/env bash
# kalki.uz — haftalik XAVFSIZ disk tozalash (cron: yakshanba 04:30). FAQAT qayta tiklanadigan narsalar, 7 kundan eskilari.
# TEGILMAYDI: ~/backups, ~/ikonka-toplamlar, kalitlar (~/.kalkifit-*, ~/.cf-token), .env/.dev.vars, ma'lumot bazalari, docker volume/ishlab turgan konteyner/tagli image, git tarixi.
# Ishlatish: bash tools/disk-tozala.sh [--quruq] [--tmp]   (--quruq: faqat nima o'chishini ko'rsatadi; --tmp: faqat /tmp — kunlik cron 04:15)
# /tmp RAM'da (tmpfs): faqat o'zimizniki, 2 soatdan eski, hech bir jarayon ishlatmayotgan test qoldiqlari. Ishlab turgan xizmat/soket/sessiya (claude-*, tmux-*, .X11-unix, systemd-private-*, snap-*) tegilmaydi.
set -u
Q=0; TMPONLY=0
for a in "$@"; do case "$a" in --quruq) Q=1;; --tmp) TMPONLY=1;; esac; done
LOG="$HOME/disk-tozala.log"; H="$HOME"
log() { echo "$(date '+%F %T') $*" | tee -a "$LOG"; }
free() { df --output=avail -B1M / | tail -1 | tr -d ' '; }
oldin=$(free)
rm_old() {   # papka ichidagi 7 kundan eski fayllar (papkaning o'zi qoladi)
  local d="$1"; [ -d "$d" ] || return 0
  if [ $Q = 1 ]; then echo "[quruq] $d: $(find "$d" -mindepth 1 -mtime +7 2>/dev/null | wc -l) ta eski element"; else find "$d" -mindepth 1 -mtime +7 -delete 2>/dev/null; fi
}
# /tmp tozalash: nomi test-qoldiq naqshiga mos (mkdtemp «nom-AbC123», playwright/puppeteer/pytest, test-*, tmp-*), 2 soatdan eski
# (papka o'zi ham, ichidagi hech bir fayl ham), hech bir jarayon fd/cwd/buyruq satrida ishlatmayotgan.
tmp_tozala() {
  local me used list n=0 kb=0 e
  me=$(id -un); used=$(mktemp); list=$(mktemp)
  { ls -l /proc/[0-9]*/cwd /proc/[0-9]*/fd/* 2>/dev/null | grep -o ' -> /tmp/[^ ]*' | sed -E 's#^ -> (/tmp/[^/]+).*#\1#'
    for c in /proc/[0-9]*/cmdline; do [ -r "$c" ] && tr '\0' '\n' < "$c" 2>/dev/null | grep -oE '^/tmp/[^/ ]+'; done; } | sort -u > "$used"
  find /tmp -maxdepth 1 -mindepth 1 -user "$me" -mmin +120 -print0 2>/dev/null | while IFS= read -r -d '' e; do
    b=${e#/tmp/}
    case "$b" in claude-*|tmux-*|ssh-*|snap*|systemd-private-*|.X11-unix|.ICE-unix|.XIM-unix|.font-unix|hsperfdata*|node-compile-cache) continue;; esac
    if ! { [ -d "$e" ] && [[ "$b" =~ ^[A-Za-z][A-Za-z0-9]*([-_.][A-Za-z0-9]+)*[-_.][A-Za-z0-9]{6}$ ]]; } \
       && ! [[ "$b" =~ ^(playwright|puppeteer|pytest-of-|test-|tmp-|tmp\.|kalki-test-|audit-|iabs_test_|\.org\.chromium\.Chromium\.) ]]; then continue; fi
    grep -qxF "$e" "$used" && continue                                   # biror jarayon ishlatyapti
    [ -d "$e" ] && [ -n "$(find "$e" -mmin -120 -print -quit 2>/dev/null)" ] && continue   # ichida yangi o'zgarish bor
    printf '%s\0' "$e"
  done > "$list"
  n=$(tr -cd '\0' < "$list" | wc -c)
  if [ "$n" -gt 0 ]; then
    kb=$(xargs -0 -r du -sk < "$list" 2>/dev/null | awk '{s+=$1} END{print s+0}')
    [ $Q = 1 ] || xargs -0 -r rm -rf -- < "$list" 2>/dev/null
  fi
  rm -f "$used" "$list"
  log "tmp-tozala: $n ta element, $((kb/1024)) MB ($([ $Q = 1 ] && echo quruq || echo o\'chirildi)); /tmp hozir $(df --output=pcent /tmp | tail -1 | tr -d ' ')"
}
if [ $TMPONLY = 1 ]; then tmp_tozala; [ $Q = 0 ] && bash "$H/projects/kalki/tools/disk-ogohlantir.sh" >/dev/null 2>&1; exit 0; fi
# 1. build/test artefaktlari (repolar ichida) — APK'lar /ilova da
rm_old "$H/projects/kalkifit-android/dist"; rm_old "$H/projects/kalkifit-android/android/app/build"; rm_old "$H/projects/kalkifit-android/android/.gradle"
rm_old "$H/projects/kalki/docs/screenshots"; rm_old "$H/projects/kalki/tools/ai-sinov/out"; rm_old "$H/projects/kalki/.wrangler"
for r in "$H"/projects/*/; do rm_old "${r}test-results"; rm_old "${r}playwright-report"; rm_old "${r}tmp"; done
# 2. paket/yuklab olish keshlari
rm_old "$H/.npm/_npx"; rm_old "$H/.npm/_cacache"; rm_old "$H/.cache/pip"; rm_old "$H/.cache/puccinialin"
command -v uv >/dev/null 2>&1 && [ $Q = 0 ] && uv cache prune >/dev/null 2>&1
# 3. docker: faqat dangling image + 7 kundan eski build cache (ishlab turgan konteyner, volume, tagli image'larga tegilmaydi)
if command -v docker >/dev/null 2>&1 && [ $Q = 0 ]; then docker image prune -f >/dev/null 2>&1; docker builder prune -f --filter until=168h >/dev/null 2>&1; fi
# 4. eski VS Code server versiyalari: eng yangi 2 tasi qoladi (lru.json bo'yicha emas, o'zgargan vaqt bo'yicha)
S="$H/.vscode-server/cli/servers"; if [ -d "$S" ] && [ $Q = 0 ]; then ls -dt "$S"/Stable-* 2>/dev/null | tail -n +3 | xargs -r rm -rf; fi
# 5. /tmp: test qoldiqlari (tmp_tozala, 2 soatdan eski) va eski sessiya scratchpad'lari (7 kundan eski)
tmp_tozala
if [ $Q = 0 ]; then
  find /tmp/claude-1000 -mindepth 3 -type f -mtime +7 -delete 2>/dev/null; find /tmp/claude-1000 -mindepth 2 -type d -empty -mtime +7 -delete 2>/dev/null
fi
# 6. disk 85% dan oshgan bo'lsa — ogohlantirish (kunlik cron ham tekshiradi)
bash "$H/projects/kalki/tools/disk-ogohlantir.sh" >/dev/null 2>&1
log "disk-tozala: bo'sh ${oldin}M → $(free)M ($([ $Q = 1 ] && echo quruq || echo bajarildi))"
