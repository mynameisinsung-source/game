# 3D 모델

`docs/story/`의 외형 설명을 보고 만든 GLB 모델 180개입니다. 모두 Blender(bpy) 스크립트로 만들었고, 원본 스크립트는 `tools/modeling/`에 있습니다.

> 사람 캐릭터는 여기 있는 것이 **임시 모델**입니다. 게임은 Higgsfield로 만든 모델(PR 4)을 씁니다.

| 폴더 | 내용 |
|---|---|
| `assets/models/*.glb` | 게임용 모델의 원본. 파일 이름이 게임 안의 이름과 같습니다. 게임은 이것을 PC용과 폰용으로 한 번 더 줄여 씁니다. |
| `assets/models/library/` | 이야기 전체에 쓸 캐릭터, 기계, 소품, 건물 89개. 눈에 잘 안 띄는 만큼 삼각형을 줄였습니다. |
| `docs/models/` | 미리보기 그림 |

![게임 안 모습](../../docs/models/in-game.jpg)

## 규격

- 단위는 미터(1칸 = 1m), 위는 +Y, 캐릭터 앞은 +Z입니다. 캐릭터 원점은 발밑, 소품 원점은 바닥 가운데입니다.
- 게임용 기계는 1칸 크기이고 원점이 칸 한가운데, 앞과 회전축이 +X입니다. `spin_*` 조각은 X축으로 돌고, `partN_*` 조각은 프로토타입 임시 모델의 N번 조각처럼 움직입니다.
- 라이브러리 기계의 움직이는 조각에는 `extras`(`motion`, `axis`, `ratio`, `range`)가 적혀 있습니다.
- `wind_down`(태엽이 풀려 멈춤)은 한 번만 재생하고 마지막 자세로 멈춰 둡니다. `boss.glb`의 등 톱니는 `gear0`, `gear1`, `gear2` 뼈로 나뉘어 있습니다.
- `npc_kid.glb`는 게임이 0.72배로 줄여 그리므로 그만큼 크게 만들었습니다(게임 안 키 1.12m).
- 그림은 WebP이고 색 그림만 들어 있습니다. 게임이 법선·금속성 그림을 읽지 않아서 뺐습니다. 넣은 판은 `tools/modeling/optimize.mjs`의 `full` 방식으로 만들 수 있습니다.
- 정점 색에 그늘과 닳은 모서리가 들어 있습니다. 재질을 바꿀 때 정점 색(`COLOR_0`)을 곱해야 제 모습이 나옵니다.

## 재질 그림

`assets/textures/<재질>_{color,normal,orm}.webp`는 모델들이 함께 쓰는 원본 재질입니다. GLB의 재질 이름(brass, oak, linen …)과 파일 이름이 같으므로, 모델에서 그림을 빼고 이름으로 붙이면 적은 용량으로 금속 반사와 천 결을 살릴 수 있습니다.

![기계 전후](../../docs/models/machines-before-after.jpg)

![사람 모델 전후](../../docs/models/people-before-after.jpg)

## 다시 만들기

`tools/modeling/build.sh`로 전부 다시 만듭니다. 크기 단위는 m(가로 × 높이 × 깊이, 쉬는 자세 기준)입니다. 미리보기 그림은 줄이기 전 모델입니다.

## 게임용

| 파일 | 크기 | 삼각형 | 동작·움직이는 조각 |
|---|---|---|---|
| `assembler.glb` | 1.04 × 1.01 × 1.04 | 23,128 | part1_arm, part2_gear |
| `belt.glb` | 1.00 × 0.47 × 1.00 | 6,540 | part1_slat, part2_slat, part3_slat, part4_slat |
| `big_cog.glb` | 1.00 × 2.09 × 2.09 | 4,788 | part0_cog |
| `boiler.glb` | 1.06 × 1.70 × 1.00 | 31,356 | 증기 헛돌이: attack, hit, idle, walk, wind_down |
| `boss.glb` | 4.73 × 5.00 × 2.10 | 53,056 | 물레치기: attack, crank, hit, idle, slam, sweep, walk, wind_down, gear0, gear1, gear2 |
| `chest.glb` | 0.98 × 0.98 × 0.95 | 6,936 |  |
| `cog.glb` | 1.00 × 1.16 × 1.16 | 4,396 | part0_cog |
| `crank.glb` | 1.10 × 0.95 × 0.72 | 5,380 | spin_crank |
| `drill.glb` | 1.45 × 1.01 × 1.04 | 18,456 | part1_bit |
| `funnel.glb` | 0.97 × 0.95 × 0.86 | 4,388 |  |
| `furnace.glb` | 1.05 × 1.36 × 1.02 | 13,232 | part1_fire |
| `gearbox.glb` | 1.04 × 1.01 × 1.04 | 27,640 |  |
| `hollow.glb` | 0.96 × 1.90 × 0.51 | 36,928 | 헛돌이: attack, hit, idle, talk, walk, wind_down |
| `lift.glb` | 0.80 × 1.04 × 1.02 | 9,568 | part1_tray, part2_tray |
| `millstone.glb` | 1.04 × 0.96 × 1.04 | 15,844 | part1_stone |
| `npc_kid.glb` | 0.50 × 1.56 × 0.38 | 53,178 | 콩이: attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `npc_miller.glb` | 0.60 × 1.72 × 0.46 | 63,360 | 배막동: attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `npc_smith.glb` | 0.54 × 1.52 × 0.73 | 61,952 | 구월: attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `player.glb` | 0.52 × 1.75 × 0.44 | 68,438 | 이음(주인공): attack, hit, idle, jump, run, swing, talk, walk, wind_down, work |
| `press.glb` | 1.04 × 1.17 × 1.00 | 10,668 | part1_head |
| `rustbug.glb` | 1.19 × 0.58 × 1.12 | 5,740 | 녹벌레: gnaw, idle, scatter, walk |
| `shaft.glb` | 1.00 × 0.21 × 0.21 | 1,212 | spin_shaft |
| `sheep.glb` | 0.76 × 1.00 × 1.25 | 28,240 | 뭉실양: attack, hit, idle, walk |
| `sorter.glb` | 1.05 × 1.01 × 1.04 | 18,412 |  |
| `splitter.glb` | 1.04 × 1.01 × 1.04 | 18,276 | part1_rotor |
| `steam_engine.glb` | 1.00 × 1.31 × 1.00 | 10,304 | spin_wheel |
| `trade_box.glb` | 1.04 × 1.12 × 1.04 | 15,820 |  |
| `ttalkkak.glb` | 0.49 × 0.80 × 0.50 | 28,032 | 딸깍: click, idle, sit, step_down, talk, walk |
| `turret.glb` | 1.13 × 0.92 × 0.93 | 9,048 | part1_gun |
| `waterwheel.glb` | 1.00 × 2.68 × 2.68 | 16,348 | spin_wheel |
| `windmill.glb` | 1.17 × 6.64 × 6.47 | 14,580 | spin_rotor |

## 게임용: 2막 바람턱

![2막](../../docs/models/act2.jpg)

| 파일 | 크기 | 삼각형 | 동작·움직이는 조각 |
|---|---|---|---|
| `fan.glb` | 1.10 × 1.01 × 1.04 | 19,992 | 바람개비: spin_blades |
| `flywheel.glb` | 1.00 × 2.10 × 2.10 | 11,652 | 고름바퀴: spin_wheel |
| `spinlamp.glb` | 1.02 × 1.10 × 0.84 | 11,704 | 돌림등: part1_glow |
| `mast.glb` | 0.94 × 2.63 × 0.80 | 7,572 | 줄기둥: part1_pulley |
| `winch.glb` | 0.95 × 0.97 × 0.95 | 12,108 | 손감개: spin_handle |
| `recorder.glb` | 0.96 × 0.95 × 1.03 | 9,912 | 기록통: spin_drum |
| `lockbox.glb` | 0.95 × 0.98 × 0.90 | 8,764 | 태엽 자물쇠 상자 |
| `signpost.glb` | 1.13 × 2.07 × 0.90 | 1,636 | 길목 이정표 |
| `npc_hansol.glb` | 0.52 × 1.76 × 0.37 | 59,900 | 한솔: hit, idle, sit, talk, walk, wind_down |
| `npc_duri.glb` | 0.49 × 1.54 × 0.58 | 72,151 | 두리: hit, idle, talk, walk, wind_down |
| `npc_courier.glb` | 0.57 × 1.72 × 0.53 | 67,945 | 배달꾼: attack, hit, idle, jump, run, talk, walk, wind_down, work |

줄기둥과 이정표는 바닥이 칸의 아래면이고 위로 칸을 넘어갑니다. 고름바퀴는 지름 2.1m입니다.

## 게임용: 3막 쇠못벌

![3막](../../docs/models/act3.jpg)

| 파일 | 크기 | 삼각형 | 동작·움직이는 조각 |
|---|---|---|---|
| `crusher.glb` | 1.03 × 1.06 × 1.00 | 18,944 | 분쇄기: spin_rollerA, spin_rollerB (서로 반대로 돌림) |
| `gripper.glb` | 1.60 × 1.65 × 0.97 | 12,848 | 집게팔: part1_arm (칸 가운데에서 Y축 회전, 집게 끝은 +X로 약 0.95) |
| `sunfire.glb` | 1.08 × 1.28 × 1.00 | 12,488 | 볕돌 화덕: part1_fire (켜졌을 때만 보임), spin_shaft |
| `bigclaw.glb` | 2.43 × 4.92 × 1.00 | 25,324 | 큰 집게 기둥: part1_arm (Y축 회전, +X로 약 1.36) |
| `winder.glb` | 1.00 × 1.99 × 1.00 | 21,184 | 감개: spin_drum |
| `npc_bongchul.glb` | 0.61 × 2.03 × 0.52 | 73,976 | 봉출: attack, hit, idle, jump, run, sit, talk, walk, wind_down, work |
| `npc_junker.glb` | 0.53 × 1.70 × 1.10 | 76,498 | 고물상: attack, hit, idle, jump, run, sit, talk, walk, wind_down, work |
| `npc_waker.glb` | 0.87 × 1.75 × 0.45 | 39,108 | 깨어난 울림이: hit, idle, sit, talk, walk, wind_down |

분쇄기 톱니 굴림대의 중심은 z ±0.205, 화덕 축은 y 0.14, 감개 원통은 y 0.55입니다. 기둥과 감개는 바닥이 칸의 아래면이고 위로 칸을 넘어갑니다.

## 게임용: 4막 한낮

![4막](../../docs/models/act4.jpg)

| 파일 | 크기 | 삼각형 | 동작·움직이는 조각 |
|---|---|---|---|
| `cart.glb` | 1.01 × 0.69 × 0.83 | 12,220 | 수레: 바퀴 밑이 칸 바닥에서 0.12 위 |
| `depot.glb` | 1.04 × 1.00 × 1.00 | 16,076 | 수레 승강장: spin_shaft, part1_arm |
| `signal.glb` | 0.62 × 1.61 × 0.62 | 10,964 | 신호 장치: part1_red, part2_green (끄면 뒤의 어두운 등이 보임) |
| `streetlamp.glb` | 0.45 × 2.76 × 0.47 | 4,456 | 거리 등불: part1_flame |
| `sunlamp.glb` | 0.72 × 0.94 × 0.62 | 5,308 | 병동 햇볕 등: part1_glow |
| `brake.glb` | 1.01 × 1.00 × 0.96 | 12,932 | 감개 제동 바퀴: part1_wheel (X축 회전) |
| `chained.glb` | 1.13 × 1.40 × 0.93 | 1,174 | 사슬에 묶인 헛돌이: 정적 모델, 앞이 +X |
| `npc_lampman.glb` | 0.51 × 2.19 × 0.66 | 70,200 | 등불이 할아범: hit, idle, sit, talk, walk, wind_down |
| `npc_jeongi.glb` | 0.53 × 1.62 × 0.44 | 67,286 | 유모 정이: hit, idle, sit, talk, walk, wind_down, work |
| `npc_guard.glb` | 0.52 × 1.76 × 1.12 | 62,936 | 초침대원: attack, hit, idle, run, sit, talk, walk, wind_down |
| `npc_worker.glb` | 0.58 × 1.78 × 0.46 | 58,996 | 정시국 일꾼: attack, hit, idle, jump, run, sit, talk, walk, wind_down, work |
| `npc_citizen.glb` | 0.49 × 1.70 × 0.41 | 66,325 | 한낮 시민: hit, idle, run, sit, talk, walk, wind_down |

승강장 팔은 칸 가운데 y 0.20에서 Y축으로 돌고 집게는 +X로 약 0.5입니다. 수레 의자 윗면은 y 0.19, 바닥은 y -0.12입니다. 신호 장치와 등불은 바닥이 칸의 아래면이고 위로 칸을 넘어갑니다. 유모 정이는 치마 앞자락 뼈(lap)가 하나 더 있습니다.

## 게임용: 5막 볕받이

![5막과 6막](../../docs/models/act5-6.jpg)

`npc_ullim`의 `sit`은 바닥에 무릎을 꿇고 앉은 자세입니다. 받침이 필요 없습니다.

| 파일 | 크기 | 삼각형 | 동작·움직이는 조각 |
|---|---|---|---|
| `mirror.glb` | 0.77 × 0.95 × 1.03 | 9,944 | part1_glass |
| `sunpot.glb` | 1.69 × 1.18 × 1.69 | 21,096 | part1_glow |
| `steam_pipe.glb` | 1.00 × 1.00 × 1.00 | 13,640 | - |
| `pump.glb` | 1.56 × 1.17 × 1.00 | 10,508 | part1_arm |
| `skylens.glb` | 0.92 × 1.06 × 0.99 | 9,184 | - |
| `lightlock.glb` | 0.74 × 1.00 × 1.00 | 4,708 | part1_glow |
| `ticker.glb` | 0.58 × 1.40 × 0.81 | 12,624 | part1_hand, part2_cloth |
| `brace.glb` | 1.24 × 2.45 × 1.24 | 17,290 | part1_ram, part2_wheel |
| `npc_ullim.glb` | 1.02 × 2.00 × 0.59 | 64,996 | hit, idle, sit, talk, walk, wind_down |

## 게임용: 6막 굴대

| 파일 | 크기 | 삼각형 | 동작·움직이는 조각 |
|---|---|---|---|
| `oldspring.glb` | 1.00 × 0.92 × 1.01 | 16,440 | spin_drum |
| `pulse.glb` | 1.00 × 0.92 × 1.01 | 16,752 | spin_drum |
| `speedlock.glb` | 1.00 × 1.17 × 1.00 | 19,806 | part2_lamp, spin_gear |
| `steadylock.glb` | 1.00 × 1.17 × 1.00 | 19,806 | part2_lamp, spin_gear |
| `springhead.glb` | 0.98 × 0.94 × 0.98 | 22,216 | part1_handles |

## 게임용: 손에 드는 것

![손에 든 모습](../../docs/models/first-person.jpg)

쥐는 자리가 원점, 도구의 위가 +Y, 날과 총구 쪽이 +X입니다. `held_hand`는 같은 자리를 쥔 오른손과 팔뚝이고 팔꿈치가 +Z(보는 사람) 쪽입니다. `held_big_hammer`는 구월, `held_hour_lance`는 표은결이 듭니다.

![도구 전체](../../docs/models/held.jpg)

| 파일 | 크기 | 삼각형 | 동작·움직이는 조각 |
|---|---|---|---|
| `held_hand.glb` | 0.14 × 0.14 × 0.57 | 10,564 | - |
| `held_wrench.glb` | 0.11 × 0.54 × 0.09 | 6,352 | - |
| `held_wood_pick.glb` | 0.65 × 0.73 × 0.07 | 4,172 | - |
| `held_copper_pick.glb` | 0.65 × 0.73 × 0.07 | 4,172 | - |
| `held_iron_pick.glb` | 0.65 × 0.73 × 0.07 | 4,172 | - |
| `held_brass_pick.glb` | 0.65 × 0.73 × 0.09 | 10,168 | - |
| `held_copper_axe.glb` | 0.29 × 0.74 × 0.06 | 4,436 | - |
| `held_iron_axe.glb` | 0.29 × 0.74 × 0.06 | 4,436 | - |
| `held_wood_sword.glb` | 0.24 × 0.89 × 0.05 | 4,448 | - |
| `held_copper_sword.glb` | 0.24 × 0.89 × 0.05 | 4,448 | - |
| `held_iron_sword.glb` | 0.24 × 0.89 × 0.05 | 4,448 | - |
| `held_brass_sword.glb` | 0.24 × 1.11 × 0.05 | 11,864 | spin_gear1, spin_gear2, spin_gear3 |
| `held_steam_gun.glb` | 0.61 × 0.30 × 0.11 | 7,640 | - |
| `held_big_hammer.glb` | 0.28 × 0.79 × 0.19 | 3,724 | - |
| `held_hour_lance.glb` | 0.12 × 2.38 × 0.05 | 5,508 | - |

## 캐릭터

![캐릭터](../../docs/models/characters.jpg)

| 파일 | 크기 | 삼각형 | 동작 |
|---|---|---|---|
| `batchim.glb` | 0.68 × 2.00 × 0.50 | 21,689 | idle, talk, walk |
| `boss_big_hand.glb` | 0.99 × 3.85 × 0.87 | 13,896 | attack, hit, idle, turn, walk, wind_down |
| `boss_dotdeung.glb` | 2.84 × 2.86 × 0.59 | 18,647 | dive, fly, hit, wind_down |
| `boss_juwodami.glb` | 3.57 × 4.68 × 2.60 | 95,154 | attack, idle, walk, wind_down |
| `boss_mulle_chigi.glb` | 3.54 × 3.74 × 1.57 | 23,338 | crank, hit, idle, slam, sweep, walk, wind_down |
| `boss_nureum.glb` | 3.96 × 4.63 × 1.96 | 27,620 | idle, press, sign, walk |
| `boss_small_hand.glb` | 1.33 × 2.09 × 1.31 | 14,184 | attack, hit, idle, turn, walk, wind_down |
| `dodam.glb` | 0.53 × 1.70 × 0.41 | 26,350 | attack, hit, hold, idle, jump, run, talk, walk, wind_down, work |
| `eungyeol.glb` | 0.54 × 2.41 × 0.46 | 27,787 | attack, hit, idle, jump, talk, walk, wind_down |
| `glass_scorpion.glb` | 0.84 × 0.72 × 1.39 | 5,058 | attack, idle, walk |
| `guwol.glb` | 0.54 × 1.52 × 0.73 | 25,160 | attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `haeon.glb` | 0.33 × 1.16 × 0.26 | 26,476 | attack, hit, idle, talk, walk, wind_down, work |
| `heotdori_carrier.glb` | 0.86 × 1.69 × 0.86 | 16,749 | attack, hit, idle, talk, walk, wind_down |
| `heotdori_nailer.glb` | 0.93 × 1.69 × 0.57 | 16,419 | attack, hit, idle, talk, walk, wind_down |
| `heotdori_sailor.glb` | 1.83 × 1.69 × 0.63 | 16,762 | attack, fly, hit, idle, talk, walk, wind_down |
| `heotdori_worker.glb` | 0.86 × 1.69 × 0.45 | 15,603 | attack, hit, idle, talk, walk, wind_down |
| `ieum.glb` | 0.52 × 1.75 × 0.44 | 27,609 | attack, hit, idle, jump, run, swing, talk, walk, wind_down, work |
| `kongi.glb` | 0.36 × 1.12 × 0.28 | 21,516 | attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `makdong.glb` | 0.60 × 1.72 × 0.46 | 25,756 | attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `mudeon.glb` | 1.68 × 2.18 × 0.76 | 23,276 | attack, grab, hit, idle, talk, walk |
| `narae.glb` | 1.06 × 1.60 × 0.46 | 25,782 | attack, hit, idle, jump, run, talk, walk, wind_down, work |
| `patrol_lamp.glb` | 0.56 × 1.42 × 0.68 | 6,420 | alarm, idle, walk, wind_down |
| `rust_blob.glb` | 1.18 × 1.21 × 1.16 | 22,166 | attack, idle, roll |
| `rust_bug.glb` | 0.34 × 0.17 × 0.32 | 2,804 | gnaw, idle, scatter, walk |
| `seorin.glb` | 0.52 × 1.72 × 1.15 | 24,984 | attack, hit, idle, jump, run, talk, walk, wind_down |
| `swim.glb` | 0.78 × 2.02 × 0.45 | 23,554 | hit, idle, step_back, talk, walk |
| `ttalkkak.glb` | 0.37 × 0.61 × 0.38 | 14,209 | click, idle, sit, step_down, talk, walk |

## 기계(연출용)

![기계(연출용)](../../docs/models/machines.jpg)

| 파일 | 크기 | 삼각형 | 동작 |
|---|---|---|---|
| `belt.glb` | 1.00 × 0.49 × 0.98 | 3,216 |  |
| `cart.glb` | 1.83 × 0.78 × 0.98 | 6,348 |  |
| `crusher.glb` | 1.23 × 1.21 × 1.37 | 9,630 |  |
| `elevator.glb` | 2.10 × 3.37 × 1.40 | 7,020 |  |
| `flywheel.glb` | 1.00 × 2.25 × 2.02 | 4,430 |  |
| `gear_large.glb` | 1.00 × 2.14 × 2.14 | 3,298 |  |
| `gear_small.glb` | 1.00 × 1.14 × 1.14 | 2,718 |  |
| `gearbox.glb` | 1.00 × 1.00 × 1.00 | 4,980 |  |
| `gripper_arm.glb` | 0.88 × 1.47 × 1.03 | 4,880 |  |
| `hand_crank.glb` | 1.12 × 1.03 × 0.65 | 3,058 |  |
| `hopper.glb` | 1.00 × 0.93 × 1.00 | 2,476 |  |
| `listening_chair.glb` | 1.43 × 2.04 × 1.68 | 6,290 |  |
| `millstone.glb` | 0.98 × 1.16 × 1.13 | 4,806 |  |
| `mirror.glb` | 1.68 × 2.21 × 0.83 | 3,870 |  |
| `pipe_elbow.glb` | 0.68 × 0.36 × 0.68 | 1,860 |  |
| `pipe_straight.glb` | 1.00 × 0.36 × 0.36 | 2,332 |  |
| `pulley.glb` | 0.50 × 1.00 × 0.54 | 1,670 |  |
| `pump.glb` | 1.00 × 1.18 × 0.92 | 6,053 |  |
| `rail.glb` | 1.00 × 0.15 × 1.12 | 1,310 |  |
| `shaft.glb` | 1.00 × 0.16 × 0.16 | 954 |  |
| `signal_box.glb` | 0.50 × 1.09 × 0.48 | 3,838 |  |
| `sluice_gate.glb` | 1.44 × 2.12 × 0.52 | 4,226 |  |
| `solar_boiler.glb` | 1.59 × 2.08 × 1.30 | 6,884 |  |
| `steam_engine.glb` | 2.21 × 1.31 × 1.30 | 4,374 |  |
| `sunstone_furnace.glb` | 0.99 × 2.02 × 1.07 | 7,006 |  |
| `water_trough.glb` | 1.00 × 0.74 × 0.75 | 816 |  |
| `water_wheel.glb` | 1.90 × 3.32 × 3.11 | 10,912 |  |
| `windmill.glb` | 2.45 × 5.27 × 3.39 | 8,020 |  |

## 소품

![소품](../../docs/models/props.jpg)

| 파일 | 크기 | 삼각형 | 동작 |
|---|---|---|---|
| `anvil.glb` | 0.75 × 0.88 × 0.57 | 1,044 |  |
| `apricot_neckerchief.glb` | 0.36 × 0.03 × 0.23 | 756 |  |
| `barrel.glb` | 0.71 × 0.84 × 0.82 | 3,028 |  |
| `bed.glb` | 1.06 × 1.00 × 2.00 | 1,486 |  |
| `bread.glb` | 0.26 × 0.16 × 0.16 | 810 |  |
| `bridge.glb` | 3.25 × 1.43 × 1.34 | 2,898 |  |
| `bush.glb` | 1.04 × 0.61 × 0.90 | 5,982 |  |
| `cracked_bell.glb` | 0.18 × 0.17 × 0.18 | 3,274 |  |
| `crate.glb` | 0.80 × 0.80 × 0.80 | 2,178 |  |
| `fence.glb` | 1.10 × 1.00 × 0.13 | 400 |  |
| `first_bell.glb` | 1.80 × 1.71 × 1.80 | 3,186 |  |
| `flour_sack.glb` | 0.54 × 0.60 × 0.54 | 926 |  |
| `haeon_drawing.glb` | 0.20 × 0.02 × 0.14 | 1,838 |  |
| `lamp_post.glb` | 0.34 × 2.58 × 0.82 | 1,864 |  |
| `matchumsoe.glb` | 0.11 × 0.54 × 0.09 | 3,978 |  |
| `mug.glb` | 0.15 × 0.10 × 0.10 | 1,062 |  |
| `niche.glb` | 1.35 × 2.20 × 1.10 | 1,882 |  |
| `notice_board.glb` | 1.90 × 2.25 × 0.71 | 1,252 |  |
| `reeds.glb` | 0.71 × 1.18 × 0.41 | 1,764 |  |
| `rocks.glb` | 1.71 × 0.73 × 1.38 | 748 |  |
| `sawol_lamp.glb` | 0.15 × 0.43 × 0.15 | 1,448 |  |
| `signpost.glb` | 1.31 × 2.08 × 0.61 | 692 |  |
| `soul_bell.glb` | 0.18 × 0.17 × 0.18 | 3,418 |  |
| `stool.glb` | 0.40 × 0.48 × 0.40 | 496 |  |
| `sunstone.glb` | 0.30 × 0.31 × 0.31 | 246 |  |
| `threshold_gear.glb` | 0.16 × 0.34 × 0.03 | 1,672 |  |
| `tree_oak.glb` | 3.04 × 3.97 × 2.86 | 26,456 |  |
| `tree_pine.glb` | 2.07 × 3.82 × 2.09 | 4,644 |  |
| `well.glb` | 1.85 × 2.70 × 1.52 | 6,378 |  |
| `workbench.glb` | 1.70 × 1.51 × 1.00 | 7,572 |  |
| `wrapped_bell.glb` | 0.19 × 0.17 × 0.21 | 4,370 |  |

## 마을 건물

![마을 건물](../../docs/models/village.jpg)

| 파일 | 크기 | 삼각형 | 동작 |
|---|---|---|---|
| `great_mill.glb` | 9.50 × 11.47 × 6.72 | 45,318 |  |
| `house_small.glb` | 5.66 × 5.92 × 5.12 | 21,664 |  |
| `house_tall.glb` | 6.08 × 8.55 × 5.52 | 28,510 |  |
