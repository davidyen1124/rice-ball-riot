# in.ttf out.woff2 – the full-width Ｑ of 好Ｑ hangs below its square and runs into the next character of a vertical line: a little smaller and higher, then saved for the web
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
f=TTFont(sys.argv[1]);n=f.getBestCmap().get(0xff31)
if n:
    g=f.getGlyphSet();pen=TTGlyphPen(None);k=.86;g[n].draw(TransformPen(pen,(k,0,0,k,500-520*k,-70+210*k)));f['glyf'][n]=pen.glyph();f['hmtx'][n]=(1000,round(125*k+500-520*k))
    top=round(760*k-70+210*k);f['vmtx'][n]=(1000,880-top)
f.flavor='woff2';f.save(sys.argv[2])
