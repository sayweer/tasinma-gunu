#!/bin/zsh
# ./calis.sh betik.py [arg...] : betiği Blender'ın içinde, bu klasörü görerek çalıştırır
cd "${0:A:h}"; f=$1; shift
/Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 --python-expr "import sys; sys.path.insert(0,'$PWD'); sys.dont_write_bytecode=True" --python $f -- "$@" 2>&1 | grep -vE "^Fra|^Saved|^$|Read prefs|^Blender (5|quit)|Time:"
