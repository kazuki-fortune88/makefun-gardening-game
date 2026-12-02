# Kebun Empat Musim

[![Kebun Empat Musim — best gardening game](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/kazuki-fortune88/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/kazuki-fortune88/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Game berkebun 2D top-down untuk bounty make.fun
[best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200):
lewati **4 musim × 7 hari (28 hari)** di kebun 12 bed (4×3), tanam 6 tanaman
orisinal, dan kumpulkan koin terbanyak di akhir Hari 28.

## Tanaman

| Tanaman | Panen | Benih | Nilai | Bonus musim |
| --- | --- | --- | --- | --- |
| Kangkung Kilat | 2 hari | 5 koin | 12 | — |
| Cabai Rawit | 3 hari | 8 koin | 20 | — |
| Stroberi Senja | 3 hari | 12 koin | 30 | Semi +10 |
| Tomat Ceria | 4 hari | 10 koin | 26 | — |
| Jagung Manis | 4 hari | 14 koin | 34 | Kemarau +12 |
| Labu Kuning | 5 hari | 18 koin | 48 | Gugur +16 |

## Cara main

1. **Cangkul** (1) bed kosong, **tanam benih** (3) dari panel kanan,
   **siram** (2) sampai tanah basah, **panen** (4) saat tanaman matang.
2. Kelembapan tanah (0–100) terbawa antar hari; tanah kering = tumbuh
   setengah kecepatan. Hujan menyiram semua bed sekaligus.
3. Gulma muncul acak tiap hari dan menghambat tumbuh — klik untuk mencabut.
4. Beli benih di Toko Benih (B). Bonus musim menambah nilai panen.
5. **Spasi** mengakhiri hari. **Esc** jeda. Target: koin terbanyak di
   akhir Hari 28 — layar akhir menampilkan skor dan rincian panen.

Gardener di layar memegang alat yang sedang dipilih (termasuk watering can
yang jelas terlihat), dan kursor mouse menampilkan ikon alat aktif.

## Suara & gambar

Semua art digambar di canvas (tanpa aset eksternal) dan semua suara
disintesis dengan WebAudio (tanam, siram, panen, koin, jingle ganti hari).
Tanpa network, fetch, eval, cookie, atau service worker.

## Menjalankan

```sh
node serve.ts        # http://localhost:8080/
```

## Build dossier

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # menulis out/dossier.json
```

## Screenshot

Empat screenshot diambil dari game asli di browser
(`?shot=cover|plant|harvest|market&seed=7`):

1. `1-cover.jpg` — taman ramai mid-game (Kemarau hari 3)
2. `2-plant.jpg` — awal Semi: menanam + menyiram
3. `3-harvest.jpg` — banyak tanaman siap panen
4. `4-market.jpg` — Toko Benih terbuka

## Lisensi

MIT — lihat [LICENSE](LICENSE).
