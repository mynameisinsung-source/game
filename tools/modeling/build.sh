#!/bin/bash
# 모델 전체를 다시 만든다. 필요한 것: Python 3.13(bpy 5.3.1, numpy, pillow, scikit-image), Node(npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp)
#   ./build.sh            전부 (4코어에서 1~2분)
#   ./build.sh humans ieum   하나만 (결과는 out/ 에만 남는다)
set -e; cd "$(dirname "$0")"; PY=${PY:-python3}; export TEX=${TEX:-$PWD/textures} OUT=$PWD/out
[ -d "$TEX" ] || (mkdir -p "$TEX"; $PY textures.py "$PWD/textures1024" "$TEX")   # 텍스처: 512픽셀을 모델에 넣는다. 더 선명하게 하려면 TEX=textures1024
run() { s=$1; shift; printf '%s\n' "$@" | xargs -P4 -I{} $PY $s.py {}; }
if [ $# -gt 0 ]; then run "$@"; exit; fi
names() { $PY -c "import sys; sys.argv=['x']; import $1; print(*$1.A)"; }
run humans ieum makdong guwol kongi narae eungyeol seorin dodam haeon; run robots $(names robots); run bosses mulle_chigi dotdeung nureum big_hand small_hand juwodami batchim rust_bug rust_blob patrol_lamp glass_scorpion
run machines $(names machines); run blocks $(names blocks); run props $(names props)
export PRE=game; run humans ieum makdong guwol kongi hansol duri courier bongchul junker waker lampman jeongi guard tockworker citizen ullim; run held $(names held); run bosses ttalkkak worker rust_bug boiler sheep mulle_chigi
M=../../assets/models; for d in characters machines props village; do node optimize.mjs out/$d $M/library/$d library; done
node optimize.mjs out/game $M game
