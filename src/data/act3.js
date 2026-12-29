// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.
export const SCENES3 = {
 "S17": {
  "title": "저울",
  "steps": [
   {
    "type": "action",
    "text": "모자를 네 개 겹쳐 쓴 사람이 저울 앞에 앉아 있다. 선반마다 금 간 종이 고깃덩이처럼 갈고리에 걸려 있다."
   },
   {
    "type": "line",
    "speaker": "봉출",
    "text": "어서 와, 어서 와! 가방에서 좋은 소리가 나네. 종이지? 금 간 것도 받아. 시세 세 배. 오늘만. 어제도 오늘만이었어."
   },
   {
    "type": "action",
    "text": "저울에 종 하나를 올려 본다. 바늘이 멈추지 않고 가늘게 떨린다."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "바늘이 왜 떨려요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "봉출",
        "text": "바람이야."
       },
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "바람은 불지 않습니다."
       },
       {
        "type": "line",
        "speaker": "봉출",
        "text": "……장사하는 데서 그런 거 묻는 거 아니야, 꼬마 종. 예의라는 게 있어."
       }
      ]
     },
     {
      "kind": "fix",
      "text": "저울이 고장 났네요. 봐 드릴까요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "봉출",
        "text": "안 고장 났어. 고장 났으면 좋겠다고 생각은 해."
       }
      ]
     },
     {
      "kind": "push",
      "text": "세 배면 팔게요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "봉출",
        "text": "시원시원하네! 자, 여기 돈. 영수증은 없어. 이름도 안 적어. 그게 서로 편해."
       }
      ]
     }
    ]
   },
   {
    "type": "line",
    "speaker": "봉출",
    "text": "한낮 가는 수레는 감개터 쪽 길이 막혀서 못 떠. 그 길 뚫을 거면, 망치 소리 나는 쪽은 피해. 거기 이상한 놈이 있어. 손을 묻어."
   }
  ]
 },
 "S18": {
  "title": "무거우시겠습니다",
  "steps": [
   {
    "type": "action",
    "text": "붉은 언덕에 작은 봉분이 줄지어 있다. 문짝만 한 울림이가 한쪽 팔로 흙을 덮는다. 다른 팔은 어깨부터 없다. 고물상 셋이 그를 둘러싸고 있다."
   },
   {
    "type": "line",
    "speaker": "고물상",
    "text": "야, 그 팔도 줘. 어차피 하나 없는 거 두 개 없으나."
   },
   {
    "type": "line",
    "speaker": "무던",
    "text": "이 팔은 쓰고 있습니다. 다 쓰면 드리겠습니다."
   },
   {
    "type": "action",
    "text": "고물상을 쫓아내거나 돈을 주어 보낸다. 이음이 버려진 기중기 집게를 어깨에 맞춰 준다."
   },
   {
    "type": "line",
    "speaker": "무던",
    "text": "팔이 생겼습니다. 큽니다. 문을 열 때 조심하겠습니다."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "왜 손을 묻어요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "무던",
        "text": "손이 제일 많이 일했습니다. 제일 먼저 쉬어야 할 것 같았습니다."
       }
      ]
     },
     {
      "kind": "fix",
      "text": "집게는 하루에 한 번 기름칠해야 해요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "무던",
        "text": "하루에 한 번. 할 일이 생겼습니다. 제가 정한 할 일은 처음입니다."
       }
      ]
     },
     {
      "kind": "push",
      "text": "왜 안 싸웠어요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "무던",
        "text": "싸우면 저분들 손이 다칩니다."
       }
      ]
     }
    ]
   },
   {
    "type": "action",
    "text": "이음의 가방 안에서 종들이 부딪쳐 울린다. 무던이 가방을 본다. 한참 본다."
   },
   {
    "type": "line",
    "speaker": "무던",
    "text": "무거우시겠습니다."
   },
   {
    "type": "line",
    "speaker": "무던",
    "text": "내려놓을 수 있는 데를 압니다. 같이 가시겠습니까."
   }
  ]
 },
 "S19": {
  "title": "이 안에 누가 있습니다",
  "steps": [
   {
    "type": "action",
    "text": "지하 계단. 촛불. 선반마다 천에 싸인 종 수백 개. 하나하나 이름표가 달려 있다. '왼쪽부터 닦던 이.' '문을 두 번 확인하던 이.'"
   },
   {
    "type": "line",
    "speaker": "받침",
    "text": "어서 오세요. 목소리를 조금만 낮춰 주세요. 자는 건 아니지만, 쉬고 있어서요."
   },
   {
    "type": "action",
    "text": "받침이 종 하나를 천에서 꺼내 이음의 손바닥에 올린다. 배경음악이 멎는다."
   },
   {
    "type": "line",
    "speaker": "받침",
    "text": "들어 보시겠어요?"
   },
   {
    "type": "action",
    "text": "아주 작은 떨림. 규칙이 있다. 심장 소리처럼. 딸깍이 다가와 종에 이마를 댄다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "이 안에, 누가 있습니다."
   },
   {
    "type": "action",
    "text": "긴 침묵. 이음의 가방이 보인다. 화면에 글자가 하나씩 뜬다. 모은 종. 녹인 종. 판 종. 숫자 말고는 아무 설명도 없다."
   },
   {
    "type": "line",
    "speaker": "받침",
    "text": "속종은 떨림을 듣고, 들은 것을 기억해요. 오래 기억하면 누군가가 돼요. 저도, 무던도요. 헛돌이도 모두 누군가예요. 아침을 잃어버린 누군가."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "왜 우리를 공격했어요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "받침",
        "text": "공격한 적이 없을 거예요. 기계 소리가 들리니 일터인 줄 알았겠지요. 늦었다고 생각했을 거예요. 평생 한 번도 늦은 적이 없는 이들이니까요."
       }
      ]
     },
     {
      "kind": "fix",
      "text": "살아 있는 거예요, 이 안에서?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "받침",
        "text": "네. 몸은 바꿀 수 있어요. 종이 있으면 언제든 다시 일어날 수 있어요."
       }
      ]
     },
     {
      "kind": "silent",
      "text": "(종을 내려다본다)",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "받침",
        "text": "괜찮아요. 천천히 쥐고 계셔도 돼요."
       }
      ]
     }
    ]
   },
   {
    "type": "line",
    "speaker": "무던",
    "text": "몰랐던 것은 잘못이 아닙니다."
   },
   {
    "type": "line",
    "speaker": "받침",
    "text": "그리고 지금부터는, 아는 것이 돼요."
   },
   {
    "type": "action",
    "text": "벽에 큰 눈금 그림이 있다. 물레와 바람개비에서 뻗은 선이 모두 아래쪽 태엽으로 이어진다."
   },
   {
    "type": "line",
    "speaker": "받침",
    "text": "하나 더 말씀드려야 해요. 물이 흐르는 것도, 바람이 부는 것도 태엽이 풀리는 힘이에요. 물레와 바람개비는 그 힘을 빌려 쓰는 거고요. 빌린 힘으로 태엽을 감으면,"
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "내려갑니다. 열둘에서 열하나 하고 반."
   },
   {
    "type": "line",
    "speaker": "받침",
    "text": "……네. 이대로면 한 해쯤 남았어요."
   }
  ]
 },
 "S20": {
  "title": "내가 녹인 종",
  "steps": [
   {
    "type": "line",
    "speaker": "받침",
    "text": "어떻게 하시겠어요? 저는 어느 쪽도 막지 않을게요. 막을 힘도 없고요."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "녹이거나 판 것도 있어요. 되돌릴 수 있어요?",
      "effects": {
       "ddalkkak_trust": 2
      },
      "reply": [
       {
        "type": "line",
        "speaker": "받침",
        "text": "연장에서 다시 떼어 내면 돼요. 판 것은 되사면 되고요. 연장은 약해지고, 금은 남아요. 그래도 돌아와요."
       },
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "말해 주셔서, 다행입니다. 저는 이미 세어 두었는데, 제가 먼저 말하고 싶지 않았습니다."
       }
      ]
     },
     {
      "kind": "fix",
      "text": "가진 건 돌려줄게요. 나머지는 나중에 얘기해요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "받침",
        "text": "나중도 괜찮아요. 여기는 늘 열려 있어요."
       },
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "……나중. 적어 두겠습니다."
       }
      ]
     },
     {
      "kind": "push",
      "text": "아직은 필요해요. 이 힘이 없으면 못 가요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "받침",
        "text": "그렇군요. 그 말을 한 분이 처음은 아니에요. 돌아온 분도 있었고요."
       },
       {
        "type": "action",
        "text": "딸깍이 이음의 등 받침대가 아니라 무던의 어깨에 가서 앉는다."
       }
      ]
     }
    ]
   },
   {
    "type": "action",
    "text": "떨림 맞추기. 톱니의 속도를 종의 떨림에 맞춘다. 두 소리가 겹치는 순간 금이 간 자리가 은은하게 빛난다. 새 몸의 눈에 호박색 불이 켜진다."
   },
   {
    "type": "line",
    "speaker": "깨어난 이",
    "text": "오늘이, 며칠입니까."
   },
   {
    "type": "line",
    "speaker": "받침",
    "text": "오늘은 오늘이에요. 출근하지 않아도 되는 오늘."
   },
   {
    "type": "line",
    "speaker": "깨어난 이",
    "text": "그럼 저는, 무엇을 합니까."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "무엇을 하고 싶어요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "깨어난 이",
        "text": "……모릅니다. 앉아서 생각해 봐도 됩니까. 앉는 것부터 하겠습니다."
       }
      ]
     },
     {
      "kind": "silent",
      "text": "(자리를 내준다)",
      "effects": {},
      "reply": [
       {
        "type": "action",
        "text": "깨어난 이가 조심스럽게 앉는다. 한 번도 앉아 본 적 없는 사람처럼."
       }
      ]
     }
    ]
   }
  ]
 },
 "S21": {
  "title": "주워담이",
  "steps": [
   {
    "type": "action",
    "text": "구덩이 바닥. 팔과 바퀴와 얼굴 판이 뒤엉킨 산이 움직인다."
   },
   {
    "type": "line",
    "speaker": "주워담이",
    "text": "고쳐 줄게. 고쳐 줄게. 여기 붙어 있어. 떨어지면 안 돼. 아무도 떨어지면 안 돼."
   },
   {
    "type": "action",
    "text": "집게팔로 하나씩 떼어 낼 때마다 주워담이가 작아진다. 마지막에는 어린아이만 한 울림이 하나만 남는다. 두 팔로 종 열두 개를 끌어안고 있다."
   },
   {
    "type": "line",
    "speaker": "주워담이",
    "text": "못 고쳤어. 열둘 다, 못 고쳤어."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "fix",
      "text": "내가 이어서 고칠게요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "주워담이",
        "text": "정말? ……그럼, 나는, 조금만 앉을게."
       }
      ]
     },
     {
      "kind": "ask",
      "text": "이름이 뭐예요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "주워담이",
        "text": "정비 담당. 이름은, 쟤들이 알아. 고치면 물어봐 줘."
       }
      ]
     },
     {
      "kind": "silent",
      "text": "(손을 내민다)",
      "effects": {},
      "reply": [
       {
        "type": "action",
        "text": "주워담이가 종을 하나씩 건넨다. 열두 번."
       }
      ]
     }
    ]
   },
   {
    "type": "action",
    "text": "볕돌 화덕에 불이 붙고 감개가 돈다. 눈금이 처음으로 올라간다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "올라갔습니다! 열하나에서 열하나 하고 반의반! 올라갔습니다!"
   },
   {
    "type": "line",
    "speaker": "무던",
    "text": "태운 것은 볕돌입니다. 해에게 빌린 것입니까."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "해는 돌려 달라고 하지 않습니다. 제가 물어보지는 못했습니다만."
   }
  ]
 }
};
