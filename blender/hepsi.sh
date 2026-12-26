#!/bin/zsh
# Varlıkları SIRAYLA üretir (aynı anda iki pişirme ekran kartı belleğini bitiriyor). ./hepsi.sh [--son] ; YALNIZ="berjer ev" ile seçilir
cd "${0:A:h}"; L=${KAYIT:-/tmp}; T=(berjer berjer2 kanepe saat lambader bitki koli hali evdekiler adam ev); [ -n "$YALNIZ" ] && T=(${=YALNIZ})
for a in $T; do case $a in evdekiler) ./calis.sh pisir2.py sehpa sifonyer $(grep -oE '^HEPSI2.*' esyalar2.py | sed -E 's/.*for f in \(//; s/\)\}//; s/,//g');; adam) ./calis.sh adam_pisir.py $1;; ev) ./calis.sh ev_pisir.py $1;; *) ./calis.sh pisir.py $a;; esac > $L/p-$a.log 2>&1
  if grep -qE "Insufficient Memory|Traceback|OLMADI|script failed" $L/p-$a.log || ! grep -q "^BITTI" $L/p-$a.log; then echo "HATA: $a (bkz. $L/p-$a.log)"; grep -E "Error|Traceback|Insufficient" $L/p-$a.log | head -3 | cut -c1-160; exit 1; fi; grep -E "^BITTI|^ISIK" $L/p-$a.log | cut -c1-140; done
cd ../web && node varlik.mjs | grep -vE "prune|quantize"
