// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.
export const SCENES5 = {
 "S30": {
  "title": "아무것도 하지 않기",
  "steps": [
   {
    "type": "action",
    "text": "흰 사막. 그림자는 발밑뿐. 커다란 흰 우산을 쓴 사람이 다가와 손가락을 입에 댄다."
   },
   {
    "type": "line",
    "speaker": "미리내",
    "text": "기계 끄세요. 전부. 가방 속 회중 톱니도요. 여기는 도는 소리가 나면 숨는 분들이 계세요."
   },
   {
    "type": "line",
    "speaker": "미리내",
    "text": "그리고 듣는 마당에 앉아 계세요. 언제까지냐고 묻지 마시고요. 그걸 묻는 사람은 보통 못 만나요."
   },
   {
    "type": "action",
    "text": "듣는 마당. 둥글게 앉은 울림이들. 모든 관절에 흰 천. 화면에 아무 안내도 뜨지 않는다."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "silent",
      "text": "(기계를 켜지 않고 기다린다)",
      "effects": {
       "shwim_open": 1
      },
      "reply": [
       {
        "type": "action",
        "text": "60초. 바람도 없다. 이윽고 천이 스치는 소리."
       },
       {
        "type": "line",
        "speaker": "쉼",
        "text": "오래 앉아 계셨습니다. 앉을 줄 아는 분은, 드뭅니다."
       }
      ]
     },
     {
      "kind": "push",
      "text": "(톱니를 돌려 소리를 낸다)",
      "effects": {},
      "reply": [
       {
        "type": "action",
        "text": "울림이들이 한꺼번에 일어난다. 몸이 먼저 일어난 얼굴이다. 몇은 떨고 있다."
       },
       {
        "type": "line",
        "speaker": "쉼",
        "text": "끄십시오. ……보셨습니까. 지금 그것이, 우리가 여기 있는 이유입니다."
       }
      ]
     }
    ]
   },
   {
    "type": "action",
    "text": "쉼의 거울 같은 얼굴에 이음이 비친다. 이어서 이음의 뒤에 선 딸깍이 비친다. 쉼이 한 걸음 물러난다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "너는."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "……하나."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "그 이름은, 이제 쓰지 않습니다. 쉼입니다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "네. 쉼. 저는 울리지 못합니다. 추가 없습니다. 그러니 안심하셔도 됩니다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "안심이 무엇인지, 아직 배우는 중입니다."
   }
  ]
 },
 "S31": {
  "title": "돌려 달라고 하지 않는 것",
  "steps": [
   {
    "type": "action",
    "text": "거울 여덟 장이 빛을 모은다. 커다란 그릇에서 김이 오르고, 관이 떨리고, 멀리 우물 펌프가 움직인다."
   },
   {
    "type": "line",
    "speaker": "미리내",
    "text": "태엽도 안 쓰고, 볕돌도 안 태우고. 해가 하루 종일 떠 있는 게 처음으로 고맙네요."
   },
   {
    "type": "line",
    "speaker": "서린",
    "text": "이 힘이면 감개를 밀 수 있습니다. 그럼 울림이가 밀 필요가 없습니다."
   },
   {
    "type": "line",
    "speaker": "나래",
    "text": "근데 첫 금 때 그 기계도 힘은 셌잖아. 듣지를 못해서 망한 거고."
   },
   {
    "type": "line",
    "speaker": "서린",
    "text": "……그럼 듣는 일만 남습니다."
   },
   {
    "type": "line",
    "speaker": "무던",
    "text": "듣는 일은, 무겁지 않습니다. 길면 무겁습니다. 짧으면, 괜찮습니다."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "짧으면 얼마나?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "무던",
        "text": "한 끼. 한 끼 동안 듣고, 밥 먹으러 가면 좋겠습니다. 저는 밥을 안 먹지만, 가고 싶습니다."
       }
      ]
     },
     {
      "kind": "fix",
      "text": "힘은 기계가 내고, 듣는 건 번갈아 하면.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "나래",
        "text": "번갈아. 어, 잠깐, 다시. 그 말 어디서 봤지?"
       },
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "물레골 감개터의 벽입니다. 지워져 있었습니다."
       }
      ]
     }
    ]
   },
   {
    "type": "action",
    "text": "우물에 물이 찬다. 멀리 그늘 끝에 울림이 몇 명이 서서 이쪽을 보고 있다."
   }
  ]
 },
 "S32": {
  "title": "멎은 날",
  "steps": [
   {
    "type": "action",
    "text": "문이 떨어져 나간 입구. 벽감마다 이름이 새겨져 있다. 손가락으로 긁어 새긴 글씨. 쉼이 그 앞을 천천히 걷는다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "종장이 도래는 우리를 만들고, 첫 금을 막았습니다. 사람들은 집으로 돌아갔습니다. 저는 그날 사람들이 춤추는 소리를 들었습니다. 좋은 소리였습니다. 누가 대신 들어갔는지는, 노래에 나오지 않았습니다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "40년 뒤 도래의 딸이 물었습니다. 힘드냐고. 저는 그런 질문을 해도 되는 줄 몰랐습니다. 받아도 되는 줄도 몰랐습니다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "그날 밤 그 사람이 추를 뺐습니다. 도담. 당신의 스승입니다."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "스승님을 원망해요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "쉼",
        "text": "그분은 우리를 풀어 주셨습니다. 그리고 우리에게 묻지 않으셨습니다. 둘 다 사실입니다. 저는 하나를 골라 미워하는 데 실패했습니다."
       }
      ]
     },
     {
      "kind": "fix",
      "text": "그 뒤에 헛돌이가 생겼군요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "쉼",
        "text": "이천이백 명이 아침을 잃었습니다. 그분도 몰랐습니다. 물었다면, 저는 말했을 것입니다. 우리 중 많은 이가 아침을 스스로 시작할 줄 모른다고."
       }
      ]
     },
     {
      "kind": "silent",
      "text": "(벽의 이름을 읽는다)",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "쉼",
        "text": "읽어 주시는군요. 이 이름을 소리 내어 읽은 사람은 두 번째입니다. 첫 번째는 울면서 읽었습니다."
       }
      ]
     }
    ]
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "당신들은 우리가 멈춘 것을 고장이라고 적었습니다. 우리는 그날을 휴일이라고 적었습니다. 이제 제가 묻겠습니다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "당신은 우리의 종을, 몇이나 녹이거나 팔았습니까."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "(숫자를 그대로 말한다)",
      "effects": {
       "shwim_open": 1
      },
      "reply": [
       {
        "type": "line",
        "speaker": "쉼",
        "text": "……맞습니다. 저는 그 숫자를 알고 있었습니다. 당신이 아는지를 몰랐습니다."
       }
      ]
     },
     {
      "kind": "fix",
      "text": "몰랐을 때 일이에요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "쉼",
        "text": "모른다는 것은 편한 방입니다. 많은 분이 거기 사십니다."
       }
      ]
     },
     {
      "kind": "push",
      "text": "저만 그런 게 아니에요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "쉼",
        "text": "네. 그것이 문제입니다."
       }
      ]
     }
    ]
   }
  ]
 },
 "S33": {
  "title": "딸깍의 대답",
  "steps": [
   {
    "type": "line",
    "speaker": "쉼",
    "text": "저는 굴대로 가려 합니다. 태엽을 붙든 쐐기를 뽑으면, 태엽은 한 번에 풀립니다. 그러면 다시는 누구도 감지 않습니다."
   },
   {
    "type": "line",
    "speaker": "서린",
    "text": "사람이 죽습니다. 한낮은 영원히 밤입니다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "압니다. 우리가 죽을 때도, 다들 아셨습니까."
   },
   {
    "type": "action",
    "text": "아무도 말하지 못한다. 딸깍이 앞으로 한 걸음 나온다. 입을 열려다 만다."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "silent",
      "text": "(딸깍이 말할 때까지 기다린다)",
      "effects": {
       "ddalkkak_trust": 1
      },
      "reply": [
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "쉼. 저는, 울리고 싶지 않습니다."
       },
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "하지만 숨고 싶지도 않습니다. 이 두 개를 같이 할 수 있는 방법을, 아직 모르겠습니다. 찾아볼 시간을 주십시오."
       },
       {
        "type": "line",
        "speaker": "쉼",
        "text": "……시간을 달라고. 네가, 나에게."
       }
      ]
     },
     {
      "kind": "push",
      "text": "(대신 대답한다) 딸깍은 다시는 안 울려요.",
      "effects": {},
      "reply": [
       {
        "type": "action",
        "text": "딸깍이 이음을 올려다본다. 열었던 입을 닫는다."
       },
       {
        "type": "line",
        "speaker": "쉼",
        "text": "이번에도, 다른 이가 대신 답하는군요."
       }
      ]
     },
     {
      "kind": "fix",
      "text": "해솥이 있어요. 이제 밀 필요가 없어요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "쉼",
        "text": "듣는 것도 일입니다. 40년 해 보았습니다."
       }
      ]
     }
    ]
   },
   {
    "type": "action",
    "text": "멀리서 비행선 엔진 소리. 울림이들이 하늘을 본다."
   }
  ]
 },
 "S34": {
  "title": "받치는 손",
  "steps": [
   {
    "type": "action",
    "text": "누름이 길을 막아선다. 가슴 창에 금이 가 있다. 누름이 손짓한다. 화면 아래에 뜻이 뜬다."
   },
   {
    "type": "line",
    "speaker": "누름",
    "text": "(돌아가. 나는 싸우기 싫다. 돌아가.)"
   },
   {
    "type": "action",
    "text": "버티는 싸움. 5분. 하늘에서 정시국의 그물이 떨어져 마을을 덮은 덮개 조각에 걸린다. 조각이 찢어지며 기운다. 아래에 울림이와 사람들이 있다."
   },
   {
    "type": "line",
    "speaker": "미리내",
    "text": "무너져요! 모두 이쪽으로!"
   },
   {
    "type": "action",
    "text": "이음이 맞춤쇠를 버팀대에 걸고 등으로 받친다. 누름이 주먹을 든 채 멈춘다. 그리고 그 옆에 와서 함께 받친다."
   },
   {
    "type": "line",
    "speaker": "누름",
    "text": "(무겁다.)"
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "fix",
      "text": "셋에 밀어요. 하나, 둘.",
      "effects": {},
      "reply": [
       {
        "type": "action",
        "text": "셋. 덮개가 제자리에 걸린다."
       },
       {
        "type": "line",
        "speaker": "누름",
        "text": "(셋을 세 주는 사람은 좋다. 언제 힘을 쓸지 아니까.)"
       }
      ]
     },
     {
      "kind": "silent",
      "text": "(눈을 맞추고 고개를 끄덕인다)",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "누름",
        "text": "(응. 지금.)"
       }
      ]
     }
    ]
   },
   {
    "type": "action",
    "text": "누름이 굴대를 가리킨다. 이음의 등을 아주 살살 민다. 이음은 앞으로 세 걸음 넘어진다."
   },
   {
    "type": "line",
    "speaker": "누름",
    "text": "(쉼을 혼자 두지 마.)"
   }
  ]
 }
};
