set -e
python3 gfx.py; ca65 jogo.s -o jogo.o; ld65 -C jogo.cfg jogo.o -o jogo.sfc
python3 - <<'P'
b=bytearray(open('jogo.sfc','rb').read()); assert len(b)==32768
b[0x7fdc:0x7fe0]=b'\xff\xff\0\0'; s=sum(b)&0xffff
b[0x7fdc:0x7fe0]=(s^0xffff).to_bytes(2,'little')+s.to_bytes(2,'little'); open('chuva-de-pedra.sfc','wb').write(b)
P
