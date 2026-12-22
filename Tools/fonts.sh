#!/bin/zsh
# Subsets Chiron GoRound TC (OFL) to exactly the characters the site uses → public/fonts/*.woff2, and the 3D lettering's outlines → src/glyphs.json
# Subset first, set the weight after: instancing the whole 51 MB variable font takes minutes.
set -e; cd ${0:A:h:h}
P=.venv/bin/python T=${TMPDIR:-/tmp}/rbr; mkdir -p $T
one(){ # weight, chars file, output, flavour
  $P -m fontTools.subset art/fonts/goround.ttf --text-file=$2 --layout-features='kern,vert,vrt2,locl,palt' --output-file=$T/s-$1-$4.ttf
  $P -m fontTools.varLib.instancer $T/s-$1-$4.ttf wght=$1 -o $T/i-$1-$4.ttf -q
  if [[ $4 == woff2 ]]; then $P -c "from fontTools.ttLib import TTFont as F;f=F('$T/i-$1-$4.ttf');f.flavor='woff2';f.save('$3')"; else cp $T/i-$1-$4.ttf $3; fi }
{ cat src/*.ts src/voice.json src/*.css index.html; print -r -- '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz！？，。、…～「」：．・×＋%/()（）─— '; } > $T/chars.txt
grep "^const L=" Tools/glyphs.mjs > $T/glyphs.txt
one 900 $T/chars.txt public/fonts/round-900.woff2 woff2 & one 700 $T/chars.txt public/fonts/round-700.woff2 woff2 & one 900 $T/glyphs.txt $T/glyph.ttf ttf & wait
node Tools/glyphs.mjs $T/glyph.ttf
ls -la public/fonts
