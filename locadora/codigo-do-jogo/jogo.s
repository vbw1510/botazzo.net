; CHUVA DE PEDRA - joguinho de teste para Super Nintendo (codigo e arte originais)
.p816
.smart -
.segment "ZEROPAGE"
frame: .res 1
nmiok: .res 1
state: .res 1       ; 0 titulo 1 jogo 2 fim
joy:   .res 2
joyold:.res 2
joynew:.res 2
px:    .res 1
py:    .res 1
inv:   .res 1
cool:  .res 1
lives: .res 1
score: .res 2       ; BCD
best:  .res 2
rng:   .res 2
snd:   .res 1
scrl:  .res 1
t0:    .res 2
t1:    .res 2
ptr:   .res 2
attr:  .res 1
oami:  .res 2
speed: .res 1
wait:  .res 1
ba:    .res 5
bx_:   .res 5
by_:   .res 5
ma:    .res 7
mx_:   .res 7
my_:   .res 7
ms:    .res 7
mt:    .res 7
.segment "BSS"
oam:   .res 544
.align 256
txt:   .res 2048

.segment "CODE"
reset:
  sei
  clc
  xce
  rep #$38
  .a16
  .i16
  ldx #$1fff
  txs
  lda #0
  tcd
  sep #$20
  .a8
  lda #$8f
  sta $2100
  stz $4200
  stz $420b
  stz $420c
  ldx #$2101
@z: stz a:0,x
  stz a:0,x
  inx
  cpx #$2134
  bne @z
  lda #$80
  sta $2115
  lda #$01
  sta $211b
  sta $211e
  lda #$30
  sta $2130
  lda #$e0
  sta $2132
  ldx #0
@ram: stz a:0,x
  inx
  cpx #$1f00
  bne @ram
  ldx #$abcd
  stx rng
  ; VRAM
  ldx #$0000
  stx $2116
  ldx #.loword(font)
  ldy #1024
  jsr vdma
  ldx #$2000
  stx $2116
  ldx #.loword(stars)
  ldy #128
  jsr vdma
  ldx #$1800
  stx $2116
  ldx #.loword(smap)
  ldy #2048
  jsr vdma
  ldx #$4000
  stx $2116
  ldx #.loword(objg)
  ldy #1024
  jsr vdma
  stz $2121
  stz $4300
  lda #$22
  sta $4301
  ldx #.loword(palg)
  stx $4302
  stz $4304
  ldx #512
  stx $4305
  lda #1
  sta $420b
  lda #$09
  sta $2105
  lda #$18
  sta $2108
  lda #$10
  sta $2109
  lda #$20
  sta $210b
  stz $210c
  lda #$02
  sta $2101
  lda #$16
  sta $212c
  jsr spcload
  jsr gotitle
  lda #$81
  sta $4200
  cli
  lda #$0f
  sta $2100

main:
  inc nmiok
@w: wai
  lda nmiok
  bne @w
  jsr clroam
  lda state
  beq @t
  cmp #1
  beq @g
  jsr over
  bra main
@t: jsr title
  bra main
@g: jsr play
  bra main

; X=origem Y=tamanho
vdma:
  lda #1
  sta $4300
  lda #$18
  sta $4301
  stx $4302
  stz $4304
  sty $4305
  lda #1
  sta $420b
  rts

nmi:
  rep #$30
  pha
  phx
  phy
  sep #$20
  lda $4210
  lda nmiok
  beq @skip
  ldx #0
  stx $2102
  stz $4300
  lda #$04
  sta $4301
  ldx #.loword(oam)
  stx $4302
  stz $4304
  ldx #544
  stx $4305
  lda #1
  sta $420b
  ldx #$1000
  stx $2116
  ldx #.loword(txt)
  ldy #2048
  jsr vdma
  lda scrl
  sta $2110
  stz $2110
  stz $2112
  stz $2112
@j: lda $4212
  and #1
  bne @j
  rep #$20
  .a16
  lda joy
  sta joyold
  lda $4218
  sta joy
  eor joyold
  and joy
  sta joynew
  sep #$20
  .a8
  inc frame
  lda frame
  and #1
  bne @ns
  dec scrl
@ns:
  stz nmiok
@skip:
  rep #$30
  ply
  plx
  pla
  rti
  .a8

irq: rti

clroam:
  ldx #0
  lda #$f0
@a: sta oam+1,x
  inx
  inx
  inx
  inx
  cpx #512
  bne @a
  lda #$aa
@b: sta oam,x
  inx
  cpx #544
  bne @b
  ldx #0
  stx oami
  rts

; A=tile  t0=x t0+1=y
spr:
  phx
  ldx oami
  sta oam+2,x
  lda t0
  sta oam,x
  lda t0+1
  sta oam+1,x
  lda #$20
  sta oam+3,x
  inx
  inx
  inx
  inx
  stx oami
  plx
  rts

rand:
  rep #$20
  .a16
  lda rng
  asl
  bcc :+
  eor #$1d87
: adc frame
  sta rng
  sep #$20
  .a8
  rts

clrtxt:
  rep #$20
  .a16
  lda #0
  ldx #0
@a: sta txt,x
  inx
  inx
  cpx #2048
  bne @a
  sep #$20
  .a8
  rts

; X=texto (0 no fim) Y=posicao*2 attr=paleta
print:
@l: lda a:0,x
  beq @e
  sec
  sbc #32
  sta txt,y
  iny
  lda attr
  sta txt,y
  iny
  inx
  bra @l
@e: rts

.macro say str,col,row,pa
  lda #($20 | (pa << 2))
  sta attr
  ldx #.loword(str)
  ldy #((row*32+col)*2)
  jsr print
.endmacro

; numero BCD em t1 -> Y
num:
  lda t1+1
  jsr @b
  lda t1
@b: pha
  lsr
  lsr
  lsr
  lsr
  jsr @d
  pla
  and #$0f
@d: clc
  adc #16
  sta txt,y
  iny
  lda #$24
  sta txt,y
  iny
  rts

; A=nota X.l=vozes
sfx:
  sta $2141
  txa
  sta $2142
  inc snd
  lda snd
  sta $2140
  rts

; mostra os 12 botoes; linha base em ptr
pads:
  ldx #0
@l: rep #$20
  .a16
  lda f:btnpos,x
  and #$00ff
  asl
  clc
  adc ptr
  tay
  txa
  asl
  phx
  tax
  lda f:btnmask,x
  plx
  and joy
  sep #$20
  .a8
  beq @off
  lda #$2c
  bra @s
@off: lda #$28
@s: sta attr
  rep #$20
  .a16
  txa
  asl
  phx
  tax
  lda f:btnname,x
  plx
  sep #$20
  .a8
  sec
  sbc #32
  sta txt,y
  iny
  lda attr
  sta txt,y
  iny
  rep #$20
  .a16
  txa
  asl
  phx
  tax
  lda f:btnname,x
  plx
  xba
  sep #$20
  .a8
  sec
  sbc #32
  sta txt,y
  iny
  lda attr
  sta txt,y
  inx
  cpx #12
  bne @l
  rts

gotitle:
  stz state
  jsr clrtxt
  say s_tit,8,5,1
  say s_sub,5,7,0
  say s_go,7,12,1
  say s_tst,7,16,0
  say s_how1,4,23,0
  say s_how2,4,25,0
  rts

title:
  ldx #(18*64)
  stx ptr
  jsr pads
  lda #120
  sta t0
  lda #72
  sta t0+1
  lda #0
  jsr spr
  jsr rand
  lda joynew+1
  and #$10
  beq :+
  jsr newgame
: rts

newgame:
  lda #1
  sta state
  jsr clrtxt
  lda #120
  sta px
  lda #180
  sta py
  lda #3
  sta lives
  stz score
  stz score+1
  lda #90
  sta inv
  stz cool
  ldx #0
@a: stz ba,x
  inx
  cpx #5
  bne @a
  ldx #0
@b: jsr spawn
  inx
  cpx #7
  bne @b
  lda #$10
  ldx #1
  jmp sfx

; nova pedra X
spawn:
  jsr rand
  lda rng
  cmp #232
  bcc :+
  sbc #120
: adc #4
  sta mx_,x
  lda rng+1
  and #$3f
  sta mt,x
  lda #240
  sta my_,x
  lda rng
  and #1
  inc
  ldy score+0
  sta ms,x
  lda score+1
  cmp #$02
  bcc :+
  inc ms,x
: lda #1
  sta ma,x
  rts

play:
  say s_pts,1,1,0
  ldx score
  stx t1
  ldy #((32+8)*2)
  jsr num
  say s_rec,19,1,0
  ldx best
  stx t1
  ldy #((32+27)*2)
  jsr num
  ldx #(26*64)
  stx ptr
  jsr pads
  ; vidas
  lda lives
  beq @nl
  sta t1
  lda #8
  sta t0
  lda #12
  sta t0+1
@lv: lda #10
  jsr spr
  lda t0
  clc
  adc #11
  sta t0
  dec t1
  bne @lv
@nl:
  ; mover (R ou L = turbo)
  lda #2
  sta speed
  lda joy
  and #$30
  beq :+
  lda #4
  sta speed
: lda joy+1
  lsr
  bcc @nr
  pha
  lda px
  clc
  adc speed
  cmp #238
  bcs :+
  sta px
: pla
@nr: lsr
  bcc @nle
  pha
  lda px
  sec
  sbc speed
  bcc :+
  cmp #2
  bcc :+
  sta px
: pla
@nle: lsr
  bcc @nd
  pha
  lda py
  clc
  adc speed
  cmp #188
  bcs :+
  sta py
: pla
@nd: lsr
  bcc @nu
  lda py
  sec
  sbc speed
  cmp #40
  bcc @nu
  sta py
@nu:
  ; tiro: A, B, X ou Y
  lda cool
  beq @can
  dec cool
  bra @nof
@can: lda joy+1
  and #$c0
  sta t1
  lda joy
  and #$c0
  ora t1
  beq @nof
  ldx #0
@fs: lda ba,x
  beq @fi
  inx
  cpx #5
  bne @fs
  bra @nof
@fi: inc ba,x
  lda px
  sta bx_,x
  lda py
  sec
  sbc #12
  sta by_,x
  lda #10
  sta cool
  lda #$09
  ldx #1
  jsr sfx
@nof:
  ; tiros
  ldx #0
@bl: lda ba,x
  beq @bn
  lda by_,x
  sec
  sbc #5
  sta by_,x
  cmp #20
  bcs :+
  stz ba,x
  bra @bn
: sta t0+1
  lda bx_,x
  sta t0
  lda #2
  jsr spr
@bn: inx
  cpx #5
  bne @bl
  ; pedras
  ldx #0
@ml: lda ma,x
  cmp #2
  bne @alive
  inc mt,x
  lda mt,x
  cmp #16
  bcc :+
  jsr spawn
  jmp @mn
: ldy #6
  cmp #7
  bcc :+
  ldy #8
: lda mx_,x
  sta t0
  lda my_,x
  sta t0+1
  tya
  jsr spr
  jmp @mn
@alive:
  lda mt,x
  beq :+
  dec mt,x
  jmp @mn
:
  lda my_,x
  clc
  adc ms,x
  sta my_,x
  cmp #224
  bcc @on
  cmp #228
  bcs @off
  jsr spawn
@off: jmp @mn
@on: sta t0+1
  lda mx_,x
  sta t0
  lda #4
  jsr spr
  ; tiro x pedra
  ldy #0
@hl: lda ba,y
  beq @hn
  lda bx_,y
  sec
  sbc mx_,x
  bpl :+
  eor #$ff
  inc
: cmp #11
  bcs @hn
  lda by_,y
  sec
  sbc my_,x
  bcs :+
  eor #$ff
  inc
: cmp #12
  bcs @hn
  lda #0
  sta ba,y
  jsr boom
  sed
  rep #$20
  .a16
  lda score
  clc
  adc #$0010
  bcs :+
  sta score
: sep #$20
  .a8
  cld
  jmp @mn
@hn: iny
  cpy #5
  bne @hl
  ; pedra x nave
  lda inv
  bne @mn
  lda px
  sec
  sbc mx_,x
  bcs :+
  eor #$ff
  inc
: cmp #11
  bcs @mn
  lda py
  sec
  sbc my_,x
  bcs :+
  eor #$ff
  inc
: cmp #11
  bcs @mn
  jsr boom
  lda #120
  sta inv
  dec lives
  bne @mn
  jmp gover
@mn: inx
  cpx #7
  beq :+
  jmp @ml
: ; nave
  lda inv
  beq @show
  dec inv
  and #4
  bne @hid
@show: lda px
  sta t0
  lda py
  sta t0+1
  lda #0
  jsr spr
@hid: rts

boom:
  lda #2
  sta ma,x
  stz mt,x
  phx
  lda #$04
  ldx #2
  jsr sfx
  plx
  rts

gover:
  lda #2
  sta state
  lda #40
  sta wait
  rep #$20
  .a16
  lda score
  cmp best
  bcc :+
  sta best
: sep #$20
  .a8
  jsr clrtxt
  say s_end,11,9,1
  say s_pts,9,12,0
  ldx score
  stx t1
  ldy #((12*32+18)*2)
  jsr num
  say s_rec,9,14,0
  ldx best
  stx t1
  ldy #((14*32+18)*2)
  jsr num
  say s_go,7,19,1
  rts

over:
  lda wait
  beq :+
  dec wait
  rts
: lda joynew+1
  and #$10
  beq :+
  jsr newgame
: rts

; envia o programa de som
spcload:
  ldx #$bbaa
@w: cpx $2140
  bne @w
  ldx #$0200
  stx $2142
  lda #1
  sta $2141
  lda #$cc
  sta $2140
@c: cmp $2140
  bne @c
  ldx #0
@l: lda f:spcp,x
  sta $2141
  txa
  sta $2140
@a: cmp $2140
  bne @a
  inx
  cpx #(spce-spcp)
  bne @l
  ldy #$0200
  sty $2142
  stz $2141
  inc
  inc
  sta $2140
@d: cmp $2140
  bne @d
  sta snd
  ldx #$4000
@e: dex
  bne @e
  rts

.segment "RODATA"
s_tit: .byte "CHUVA DE PEDRA",0
s_sub: .byte "JOGO DE TESTE - LOCADORA",0
s_go:  .byte "APERTE START PARA JOGAR",0
s_tst: .byte "TESTE O SEU CONTROLE",0
s_how1:.byte "DIRECIONAL MOVE A NAVE",0
s_how2:.byte "A B X Y ATIRA - L R TURBO",0
s_pts: .byte "PONTOS",0
s_rec: .byte "RECORDE",0
s_end: .byte "FIM DE JOGO",0
btnpos: .byte 1,3,5,7,10,12,14,16,19,22,25,29
btnname: .byte "< ","^ ","_ ","> ","A ","B ","X ","Y ","L ","R ","SE","ST"
btnmask: .word $0200,$0800,$0400,$0100,$0080,$8000,$0040,$4000,$0020,$0010,$2000,$1000
font:  .incbin "font.bin"
stars: .incbin "stars.bin"
objg:  .incbin "obj.bin"
palg:  .incbin "pal.bin"
smap:  .incbin "smap.bin"
spcp:  .incbin "spc.bin"
spce:

.segment "HEADER"
  .byte "CHUVA DE PEDRA       "
  .byte $20,$00,$05,$00,$01,$33,$00
  .word $ffff,$0000
  .word 0,0,0,0,0,nmi,0,irq
  .word 0,0,0,0,0,0,reset,irq
