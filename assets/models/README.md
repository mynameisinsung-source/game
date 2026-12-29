# 3D 모델

`docs/story/`의 외형 설명을 보고 만든 GLB 모델 120개입니다. 모두 Blender(bpy) 스크립트로 만들었고, 원본 스크립트는 `tools/modeling/`에 있습니다.

> 사람 캐릭터(이음, 배막동, 구월, 콩이, 나래, 표은결, 서린, 도담, 해온)는 **임시 모델**입니다. Higgsfield로 만든 모델이 준비되면 같은 파일 이름과 동작 이름으로 바꿔 넣으면 됩니다.

| 폴더 | 내용 |
|---|---|
| `assets/models/*.glb` | 프로토타입이 바로 읽는 모델. 파일 이름이 게임 안의 이름과 같습니다. |
| `assets/models/library/` | 이야기 전체에 쓸 캐릭터, 기계, 소품, 건물 |
| `docs/models/` | 미리보기 그림 |

![게임 안 모습](../../docs/models/in-game.jpg)

## 규격

- 단위는 미터(1칸 = 1m), 위는 +Y, 캐릭터 앞은 +Z입니다. 캐릭터 원점은 발밑, 소품 원점은 바닥 가운데입니다.
- 게임용 기계는 1칸 크기이고 원점이 칸 한가운데, 앞과 회전축이 +X입니다. `spin_*` 조각은 X축으로 돌고, `partN_*` 조각은 프로토타입 임시 모델의 N번 조각처럼 움직입니다.
- 라이브러리 기계의 움직이는 조각에는 `extras`(`motion`, `axis`, `ratio`, `range`)가 적혀 있습니다.
- `wind_down`(태엽이 풀려 멈춤)은 한 번만 재생하고 마지막 자세로 멈춰 둡니다. `boss.glb`의 등 톱니는 `gear0`, `gear1`, `gear2` 뼈로 나뉘어 있습니다.
- `npc_kid.glb`는 게임이 0.72배로 줄여 그리므로 그만큼 크게 만들었습니다(게임 안 키 1.12m).
- 게임용 모델에는 색 그림만 들어 있습니다. 게임이 법선·금속성 그림을 읽지 않아서 뺐습니다(라이브러리 모델에는 있음). 넣으려면 `build.sh` 마지막 줄의 `game`을 지우고 다시 만드세요.
- 정점 색에 그늘과 닳은 모서리가 들어 있습니다. 재질을 바꿀 때 정점 색(`COLOR_0`)을 곱해야 제 모습이 나옵니다.

## 다시 만들기

`tools/modeling/build.sh`로 전부 다시 만듭니다. 크기 단위는 m(가로 × 높이 × 깊이, 쉬는 자세 기준)입니다.

## 게임용

| 파일 | 크기 | 삼각형 | 동작·움직이는 조각 |
|---|---|---|---|
| `assembler.glb` | 1.02 × 1.01 × 1.02 | 10,424 | part1_arm, part2_gear |
| `belt.glb` | 1.00 × 0.47 × 1.01 | 4,844 | part1_slat, part2_slat, part3_slat, part4_slat |
| `big_cog.glb` | 1.00 × 2.09 × 2.09 | 4,788 | part0_cog |
| `boiler.glb` | 1.06 × 1.70 × 1.00 | 31,356 | 증기 헛돌이: attack, hit, idle, walk, wind_down |
| `boss.glb` | 4.73 × 5.00 × 2.10 | 52,960 | 물레치기: attack, crank, hit, idle, slam, sweep, walk, wind_down, gear0, gear1, gear2 |
| `chest.glb` | 0.98 × 0.96 × 0.95 | 5,940 |  |
| `cog.glb` | 1.00 × 1.16 × 1.16 | 3,628 | part0_cog |
| `crank.glb` | 1.10 × 0.95 × 0.72 | 5,380 | spin_crank |
| `drill.glb` | 1.43 × 1.01 × 1.01 | 9,112 | part1_bit |
| `funnel.glb` | 0.97 × 0.95 × 0.86 | 4,388 |  |
| `furnace.glb` | 1.06 × 1.36 × 1.02 | 13,208 | part1_fire |
| `gearbox.glb` | 1.01 × 1.01 × 1.01 | 11,256 |  |
| `hollow.glb` | 0.96 × 1.90 × 0.51 | 36,928 | 헛돌이: attack, hit, idle, talk, walk, wind_down |
| `lift.glb` | 0.80 × 1.04 × 1.02 | 9,568 | part1_tray, part2_tray |
| `millstone.glb` | 1.02 × 0.96 × 1.02 | 9,252 | part1_stone |
| `npc_kid.glb` | 0.50 × 1.56 × 0.38 | 26,296 | 콩이: attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `npc_miller.glb` | 0.60 × 1.72 × 0.46 | 29,036 | 배막동: attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `npc_smith.glb` | 0.54 × 1.52 × 0.73 | 26,932 | 구월: attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `player.glb` | 0.52 × 1.75 × 0.44 | 34,280 | 이음(주인공): attack, hit, idle, jump, run, swing, talk, walk, wind_down, work |
| `press.glb` | 1.02 × 1.13 × 1.00 | 7,372 | part1_head |
| `rustbug.glb` | 1.19 × 0.58 × 1.12 | 5,740 | 녹벌레: gnaw, idle, scatter, walk |
| `shaft.glb` | 1.00 × 0.21 × 0.21 | 1,212 | spin_shaft |
| `sheep.glb` | 0.76 × 1.00 × 1.25 | 28,240 | 뭉실양: attack, hit, idle, walk |
| `sorter.glb` | 1.03 × 1.01 × 1.01 | 12,300 |  |
| `splitter.glb` | 1.01 × 1.01 × 1.01 | 10,628 | part1_rotor |
| `steam_engine.glb` | 1.00 × 1.31 × 1.00 | 10,304 | spin_wheel |
| `trade_box.glb` | 1.01 × 1.12 × 1.01 | 9,732 |  |
| `ttalkkak.glb` | 0.49 × 0.80 × 0.50 | 28,032 | 딸깍: click, idle, sit, step_down, talk, walk |
| `turret.glb` | 1.13 × 0.92 × 0.93 | 9,048 | part1_gun |
| `waterwheel.glb` | 1.00 × 2.68 × 2.68 | 16,348 | spin_wheel |
| `windmill.glb` | 1.17 × 6.64 × 6.47 | 14,676 | spin_rotor |

## 캐릭터

![캐릭터](../../docs/models/characters.jpg)

| 파일 | 크기 | 삼각형 | 동작 |
|---|---|---|---|
| `batchim.glb` | 0.68 × 2.00 × 0.50 | 50,692 | idle, talk, walk |
| `boss_big_hand.glb` | 0.99 × 3.85 × 0.87 | 33,684 | attack, hit, idle, turn, walk, wind_down |
| `boss_dotdeung.glb` | 2.84 × 2.86 × 0.59 | 44,480 | dive, fly, hit, wind_down |
| `boss_juwodami.glb` | 3.57 × 4.68 × 2.60 | 193,936 | attack, idle, walk, wind_down |
| `boss_mulle_chigi.glb` | 3.54 × 3.74 × 1.57 | 52,960 | crank, hit, idle, slam, sweep, walk, wind_down |
| `boss_nureum.glb` | 3.96 × 4.63 × 1.96 | 57,776 | idle, press, sign, walk |
| `boss_small_hand.glb` | 1.33 × 2.09 × 1.31 | 32,200 | attack, hit, idle, turn, walk, wind_down |
| `dodam.glb` | 0.53 × 1.70 × 0.41 | 32,284 | attack, hit, hold, idle, jump, run, talk, walk, wind_down, work |
| `eungyeol.glb` | 0.54 × 2.41 × 0.46 | 34,032 | attack, hit, idle, jump, talk, walk, wind_down |
| `glass_scorpion.glb` | 0.84 × 0.72 × 1.39 | 6,876 | attack, idle, walk |
| `guwol.glb` | 0.54 × 1.52 × 0.73 | 26,932 | attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `haeon.glb` | 0.33 × 1.16 × 0.26 | 30,752 | attack, hit, idle, talk, walk, wind_down, work |
| `heotdori_carrier.glb` | 0.86 × 1.69 × 0.86 | 39,184 | attack, hit, idle, talk, walk, wind_down |
| `heotdori_nailer.glb` | 0.93 × 1.69 × 0.57 | 38,816 | attack, hit, idle, talk, walk, wind_down |
| `heotdori_sailor.glb` | 1.83 × 1.69 × 0.63 | 39,624 | attack, fly, hit, idle, talk, walk, wind_down |
| `heotdori_worker.glb` | 0.86 × 1.69 × 0.45 | 36,928 | attack, hit, idle, talk, walk, wind_down |
| `ieum.glb` | 0.52 × 1.75 × 0.44 | 34,280 | attack, hit, idle, jump, run, swing, talk, walk, wind_down, work |
| `kongi.glb` | 0.36 × 1.12 × 0.28 | 26,296 | attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `makdong.glb` | 0.60 × 1.72 × 0.46 | 29,036 | attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `mudeon.glb` | 1.68 × 2.18 × 0.76 | 43,904 | attack, grab, hit, idle, talk, walk |
| `narae.glb` | 1.06 × 1.60 × 0.46 | 31,768 | attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `patrol_lamp.glb` | 0.56 × 1.42 × 0.68 | 11,192 | alarm, idle, walk, wind_down |
| `rust_blob.glb` | 1.18 × 1.21 × 1.16 | 41,168 | attack, idle, roll |
| `rust_bug.glb` | 0.34 × 0.17 × 0.32 | 5,740 | gnaw, idle, scatter, walk |
| `seorin.glb` | 0.52 × 1.72 × 1.15 | 30,748 | attack, hit, idle, jump, run, talk, walk, wind_down |
| `swim.glb` | 0.78 × 2.02 × 0.45 | 53,428 | hit, idle, step_back, talk, walk |
| `ttalkkak.glb` | 0.37 × 0.61 × 0.38 | 28,032 | click, idle, sit, step_down, talk, walk |

## 기계(연출용)

![기계(연출용)](../../docs/models/machines.jpg)

| 파일 | 크기 | 삼각형 | 동작 |
|---|---|---|---|
| `belt.glb` | 1.00 × 0.49 × 0.98 | 6,512 |  |
| `cart.glb` | 1.83 × 0.78 × 0.98 | 14,056 |  |
| `crusher.glb` | 1.23 × 1.22 × 1.37 | 19,772 |  |
| `elevator.glb` | 2.10 × 3.37 × 1.40 | 13,116 |  |
| `flywheel.glb` | 1.00 × 2.25 × 2.02 | 10,280 |  |
| `gear_large.glb` | 1.00 × 2.14 × 2.14 | 5,956 |  |
| `gear_small.glb` | 1.00 × 1.14 × 1.14 | 3,948 |  |
| `gearbox.glb` | 1.00 × 1.00 × 1.00 | 9,416 |  |
| `gripper_arm.glb` | 0.88 × 1.47 × 1.03 | 8,152 |  |
| `hand_crank.glb` | 1.12 × 1.03 × 0.66 | 5,712 |  |
| `hopper.glb` | 1.00 × 0.93 × 1.00 | 5,224 |  |
| `listening_chair.glb` | 1.44 × 2.04 × 1.68 | 13,392 |  |
| `millstone.glb` | 0.99 × 1.16 × 1.13 | 8,496 |  |
| `mirror.glb` | 1.68 × 2.21 × 0.84 | 7,780 |  |
| `pipe_elbow.glb` | 0.68 × 0.36 × 0.68 | 3,204 |  |
| `pipe_straight.glb` | 1.00 × 0.36 × 0.36 | 4,520 |  |
| `pulley.glb` | 0.50 × 1.00 × 0.54 | 2,928 |  |
| `pump.glb` | 1.00 × 1.18 × 0.92 | 10,624 |  |
| `rail.glb` | 1.00 × 0.15 × 1.12 | 3,288 |  |
| `shaft.glb` | 1.00 × 0.16 × 0.16 | 1,212 |  |
| `signal_box.glb` | 0.50 × 1.09 × 0.49 | 5,156 |  |
| `sluice_gate.glb` | 1.44 × 2.12 × 0.52 | 8,738 |  |
| `solar_boiler.glb` | 1.59 × 2.08 × 1.30 | 14,220 |  |
| `steam_engine.glb` | 2.22 × 1.31 × 1.30 | 9,924 |  |
| `sunstone_furnace.glb` | 0.99 × 2.02 × 1.07 | 12,520 |  |
| `water_trough.glb` | 1.00 × 0.74 × 0.75 | 2,044 |  |
| `water_wheel.glb` | 1.90 × 3.32 × 3.11 | 25,452 |  |
| `windmill.glb` | 2.45 × 5.27 × 3.39 | 17,528 |  |

## 소품

![소품](../../docs/models/props.jpg)

| 파일 | 크기 | 삼각형 | 동작 |
|---|---|---|---|
| `anvil.glb` | 0.75 × 0.89 × 0.57 | 1,368 |  |
| `apricot_neckerchief.glb` | 0.36 × 0.03 × 0.23 | 1,892 |  |
| `barrel.glb` | 0.71 × 0.84 × 0.82 | 3,028 |  |
| `bed.glb` | 1.06 × 1.00 × 2.00 | 3,528 |  |
| `bread.glb` | 0.26 × 0.16 × 0.16 | 1,052 |  |
| `bridge.glb` | 3.25 × 1.43 × 1.34 | 7,256 |  |
| `bush.glb` | 1.04 × 0.61 × 0.90 | 5,982 |  |
| `cracked_bell.glb` | 0.18 × 0.17 × 0.18 | 4,944 |  |
| `crate.glb` | 0.80 × 0.80 × 0.80 | 5,568 |  |
| `fence.glb` | 1.10 × 1.00 × 0.14 | 960 |  |
| `first_bell.glb` | 1.80 × 1.71 × 1.80 | 7,136 |  |
| `flour_sack.glb` | 0.54 × 0.60 × 0.54 | 1,036 |  |
| `haeon_drawing.glb` | 0.20 × 0.02 × 0.14 | 2,566 |  |
| `lamp_post.glb` | 0.34 × 2.58 × 0.82 | 3,440 |  |
| `matchumsoe.glb` | 0.11 × 0.54 × 0.09 | 6,352 |  |
| `mug.glb` | 0.15 × 0.10 × 0.10 | 1,188 |  |
| `niche.glb` | 1.36 × 2.20 × 1.12 | 3,228 |  |
| `notice_board.glb` | 1.90 × 2.25 × 0.72 | 2,760 |  |
| `reeds.glb` | 0.71 × 1.18 × 0.41 | 3,784 |  |
| `rocks.glb` | 1.71 × 0.73 × 1.38 | 780 |  |
| `sawol_lamp.glb` | 0.15 × 0.43 × 0.15 | 1,900 |  |
| `signpost.glb` | 1.31 × 2.08 × 0.61 | 916 |  |
| `soul_bell.glb` | 0.18 × 0.17 × 0.18 | 5,076 |  |
| `stool.glb` | 0.40 × 0.48 × 0.40 | 984 |  |
| `sunstone.glb` | 0.30 × 0.31 × 0.31 | 246 |  |
| `threshold_gear.glb` | 0.16 × 0.34 × 0.03 | 2,768 |  |
| `tree_oak.glb` | 3.04 × 3.97 × 2.86 | 27,462 |  |
| `tree_pine.glb` | 2.07 × 3.82 × 2.09 | 5,236 |  |
| `well.glb` | 1.85 × 2.70 × 1.52 | 11,684 |  |
| `workbench.glb` | 1.70 × 1.51 × 1.00 | 14,488 |  |
| `wrapped_bell.glb` | 0.19 × 0.17 × 0.21 | 5,444 |  |

## 마을 건물

![마을 건물](../../docs/models/village.jpg)

| 파일 | 크기 | 삼각형 | 동작 |
|---|---|---|---|
| `great_mill.glb` | 9.50 × 11.47 × 6.72 | 90,972 |  |
| `house_small.glb` | 5.66 × 5.92 × 5.12 | 41,424 |  |
| `house_tall.glb` | 6.08 × 8.55 × 5.52 | 56,184 |  |
