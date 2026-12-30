// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.
export const SCENES6 = {
 "S35": {
  "title": "다리의 등불",
  "steps": [
   {
    "type": "action",
    "text": "다섯 다리가 기둥 하나로 모인다. 낮은 쿵 소리가 발바닥으로 느껴진다. 도와준 지역의 다리마다 등불이 켜져 있다."
   },
   {
    "type": "line",
    "speaker": "나래",
    "text": "저거 우리 마을 연이다. 아빠가 걸었어. 저 높이면, 하늘을 봤다는 거잖아."
   },
   {
    "type": "line",
    "speaker": "무던",
    "text": "쿵, 하고 다음 쿵까지, 열한 걸음입니다. 물레골에서는 여섯 걸음이었습니다."
   },
   {
    "type": "action",
    "text": "마지막 모닥불. 딸깍이 불가에 앉아 이음을 본다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "저는, 아직 당신에게 말하지 않은 것이 있습니다. 말해도 되는지 모르겠습니다. 저와 더 있어 주실 시간이 있습니까.",
    "if": [
     [
      {
       "var": "ddalkkak_trust",
       "op": "<",
       "value": 6
      }
     ]
    ]
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "종방의 선반이 아직 많이 차 있습니다. 부탁하려면, 부탁받을 분들이 깨어 있어야 할 것 같습니다.",
    "if": [
     [
      {
       "var": "bells_returned",
       "op": "<",
       "value": 40
      }
     ]
    ]
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "감개터 몇 곳은 아직 물과 바람으로 돕니다. 한쪽에서 감고 한쪽에서 풀고 있습니다.",
    "if": [
     [
      {
       "var": "earned_stations",
       "op": "<",
       "value": 3
      }
     ]
    ]
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "두 분 가운데 한 분이라도 우리 말을 들어 주실까요. 아직은 자신이 없습니다.",
    "if": [
     [
      {
       "var": "eungyeol_open",
       "op": "<",
       "value": 2
      },
      {
       "var": "shwim_open",
       "op": "<",
       "value": 2
      }
     ]
    ]
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "준비가 되었는지는 모르겠습니다. 하지만 혼자는 아닌 것 같습니다. 세지 않아도 알겠습니다.",
    "if": [
     [
      {
       "var": "ddalkkak_trust",
       "op": ">=",
       "value": 6
      },
      {
       "var": "bells_returned",
       "op": ">=",
       "value": 40
      },
      {
       "var": "earned_stations",
       "op": ">=",
       "value": 3
      },
      {
       "var": "eungyeol_open",
       "op": ">=",
       "value": 2
      }
     ],
     [
      {
       "var": "ddalkkak_trust",
       "op": ">=",
       "value": 6
      },
      {
       "var": "bells_returned",
       "op": ">=",
       "value": 40
      },
      {
       "var": "earned_stations",
       "op": ">=",
       "value": 3
      },
      {
       "var": "shwim_open",
       "op": ">=",
       "value": 2
      }
     ]
    ]
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "fix",
      "text": "들어가자.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "네. 계단이 몇 칸인지는, 이번에는 세지 않겠습니다."
       }
      ]
     },
     {
      "kind": "ask",
      "text": "조금 더 있다 가도 될까?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "됩니다. 문은 열려 있고, 저희는 앉을 줄 압니다."
       }
      ]
     }
    ]
   }
  ]
 },
 "S36": {
  "title": "밥은 먹었냐",
  "steps": [
   {
    "type": "action",
    "text": "붉은 빛. 산만 한 태엽의 옆면이 천천히 지나간다. 쐐기 손잡이를 붙든 사람이 있다. 손목에 살구색 천. 돌아보지 않는다."
   },
   {
    "type": "line",
    "speaker": "도담",
    "text": "밥은 먹었냐."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "push",
      "text": "3년이에요. 3년!",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "도담",
        "text": "안다. 벽에 그어 놨다. ……더 해라. 들을 만큼 들었다고 생각되면 내가 말하마. 안 할 거지만."
       }
      ]
     },
     {
      "kind": "ask",
      "text": "스승님은요? 드셨어요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "도담",
        "text": "볕에 말린 살구. 다 떨어진 지 좀 됐다. ……울지 마라. 살구 갖고."
       }
      ]
     },
     {
      "kind": "silent",
      "text": "(옆에서 쐐기를 같이 잡는다)",
      "effects": {},
      "reply": [
       {
        "type": "action",
        "text": "두 사람이 나란히 쐐기를 잡는다. 도담의 어깨가 3년 만에 조금 내려온다."
       },
       {
        "type": "line",
        "speaker": "도담",
        "text": "그렇게 잡으면 손목 나간다. ……그래. 그렇게."
       }
      ]
     }
    ]
   },
   {
    "type": "line",
    "speaker": "도담",
    "text": "멎은 날 이야기는 들었겠지. 하나한테 들었으면 제대로 들었겠구나."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "왜 저한테 말 안 했어요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "도담",
        "text": "말하면 네가 짊어질까 봐. 아니, 말하면 네가 날 다르게 볼까 봐. 둘 중에 뒤에 게 진짜다."
       }
      ]
     },
     {
      "kind": "push",
      "text": "묻지도 않고 멈추고, 말도 안 하고 떠나고. 똑같잖아요.",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "도담",
        "text": "……그래. 똑같다. 두 번이나 했다. 세 번째는 안 하려고 여기 붙어 있었는데, 붙어 있는 것도 말없이 했구나."
       }
      ]
     },
     {
      "kind": "fix",
      "text": "쐐기가 얼마나 버텨요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "도담",
        "text": "내가 잡고 있으면 한 해. 놓으면 한 끼."
       }
      ]
     }
    ]
   },
   {
    "type": "line",
    "speaker": "도담",
    "text": "허리에 찬 거 내놔 봐라. 아니, 주지 말고. 그냥 봐라. 손잡이가 왜 그렇게 무거운지 생각해 본 적 없냐."
   },
   {
    "type": "action",
    "text": "맞춤쇠의 둥근 손잡이. 딸깍의 빈 가슴 창. 크기가 같다. 처음 만난 날 맞춤쇠를 가슴에 대자 눈에 불이 켜졌던 장면이 겹친다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "……제 것입니다."
   },
   {
    "type": "line",
    "speaker": "도담",
    "text": "네가 매일 쥐고 고치길 바랐다. 부리는 데 쓰던 걸로 고치는 법을 배우면, 언젠가 네가 정할 수 있을 거라고."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "그걸 왜 지금 말해요?",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "도담",
        "text": "말하면, 네가 정한 게 아니게 되니까."
       },
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "말하지 않아서, 지금 화가 나신 것 같습니다."
       },
       {
        "type": "line",
        "speaker": "도담",
        "text": "……얘가 나보다 낫다."
       }
      ]
     },
     {
      "kind": "silent",
      "text": "(맞춤쇠를 딸깍에게 내민다)",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "아직, 들고 계셔 주십시오. 받을지 말지, 제가 생각하고 있습니다."
       }
      ]
     }
    ]
   }
  ]
 },
 "S37": {
  "title": "근무표",
  "steps": [
   {
    "type": "action",
    "text": "끝이 보이지 않는 벽에 글씨가 빼곡하다. 가장 오래된 쪽으로 갈수록 이름이 짧고 다양하다."
   },
   {
    "type": "line",
    "speaker": "나래",
    "text": "'가람, 아침 전 한 끼. 보라, 아침 뒤 한 끼. 촌장, 점심 전 한 끼.' ……뭐야, 이거. 예언서가 아니라 근무표잖아."
   },
   {
    "type": "line",
    "speaker": "서린",
    "text": "같은 이름이 두 번 나오려면, 석 달이 지나야 합니다."
   },
   {
    "type": "line",
    "speaker": "무던",
    "text": "옆으로 갈수록 이름이 줄어듭니다. 여기부터는 숫자만 있습니다."
   },
   {
    "type": "line",
    "speaker": "도담",
    "text": "처음엔 다 같이 했다. 그러다 누가 돈을 주고 빠지고, 누가 빠질 수 있는 집안이 되고, 남은 사람만 남았다. 우리 어머니는 그 사람들을 구하려고 울림이를 만들었어. 다음에 남겨질 게 누군지는 생각 못 하고."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "번갈아 감을 것."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "부탁의 말이었습니다. 명령이 아니라."
   }
  ]
 },
 "S38": {
  "title": "세 개의 답",
  "steps": [
   {
    "type": "action",
    "text": "넓고 빈 방. 가운데에 큰태엽의 머리. 둘레에 의자 다섯 개. 왼쪽 문으로 표은결이, 오른쪽 문으로 쉼이 들어온다. 큰 떨림. 태엽이 헛돌기 시작한다."
   },
   {
    "type": "line",
    "speaker": "도담",
    "text": "쐐기가 갈라졌다! 한 끼 남았다!"
   },
   {
    "type": "line",
    "speaker": "표은결",
    "text": "추를 찾으셨군요. 부탁드립니다. 4천 명입니다. 제 딸도 있습니다. 숨기지 않겠습니다. 저는 지금 국장으로 말하는지 어미로 말하는지 구별하지 못합니다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "손을 떼십시오. 그것으로 충분합니다. 우리는 40년을 드렸습니다. 더 드릴 것이 없습니다."
   },
   {
    "type": "line",
    "speaker": "표은결",
    "text": "……하나만 묻겠습니다. 이번에는 정말로 묻는 겁니다. 다른 방법이 있습니까. 있다면 저는 의자에 앉겠습니다.",
    "if": [
     [
      {
       "var": "eungyeol_open",
       "op": ">=",
       "value": 2
      }
     ]
    ]
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "당신은 숫자를 속이지 않았고, 앉아서 기다릴 줄 알았습니다. ……들어 보겠습니다. 듣는 것까지는, 하겠습니다.",
    "if": [
     [
      {
       "var": "shwim_open",
       "op": ">=",
       "value": 2
      }
     ]
    ]
   },
   {
    "type": "action",
    "text": "딸깍이 가운데로 걸어 나온다. 이음을 본다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "정하셔야 합니다. 저는, 어느 쪽이든 말해 주시면 좋겠습니다. 이번에는 말하지 않고 하지 말아 주십시오."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "push",
      "text": "종을 울린다",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "……네. 말해 주셔서 감사합니다."
       }
      ],
      "endings": [
       "A"
      ]
     },
     {
      "kind": "silent",
      "text": "손을 뗀다",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "……네. 조용해지겠군요."
       }
      ],
      "endings": [
       "B"
      ]
     },
     {
      "kind": "ask",
      "text": "같이 감는다",
      "effects": {},
      "reply": [
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "같이. ……그 말은, 제가 배운 적이 없는 신호입니다."
       }
      ],
      "endings": [
       "C",
       "D"
      ]
     }
    ]
   }
  ]
 },
 "S39": {
  "title": "엔딩 A: 제시간",
  "steps": [
   {
    "type": "action",
    "text": "맞춤쇠의 손잡이가 딸깍의 가슴에 들어간다. 꼭 맞는다. 맑고 아름다운 종소리. 게임에서 가장 아름다운 소리다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "일어날 시간입니다."
   },
   {
    "type": "action",
    "text": "쉼의 몸이 돌아선다. 천이 하나씩 흘러내린다. 얼굴은 이음을 보는데 발은 의자로 간다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "아. ……이 소리였지요."
   },
   {
    "type": "action",
    "text": "한낮. 하늘이 열린다. 사람들이 말없이 거리로 나온다. 병동 창가에서 해온이 얼굴을 찡그린다."
   },
   {
    "type": "line",
    "speaker": "해온",
    "text": "눈부셔! 엄마, 진짜 눈부셔! 못 보겠어!"
   },
   {
    "type": "action",
    "text": "표은결이 커튼을 잡는다. 닫지 않는다. 창 아래로 울림이들이 줄 맞춰 걸어간다."
   },
   {
    "type": "line",
    "speaker": "해온",
    "text": "엄마. 저 사람들은 어디 가?"
   },
   {
    "type": "action",
    "text": "표은결은 대답하지 않는다. 이름을 외우듯 입술만 움직인다."
   },
   {
    "type": "action",
    "text": "물레골. 빵 냄새. 모든 물레가 돈다. 침대 옆에 딸깍이 서 있다. 가슴 창은 가득 찼고, 눈에는 불이 없다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "일어날 시간입니다."
   },
   {
    "type": "action",
    "text": "콩이가 빵 반쪽을 내민다. 딸깍은 받지 않는다."
   },
   {
    "type": "action",
    "text": "화면이 어두워진다. '모든 것이 제시간에 돌아갑니다.'"
   }
  ]
 },
 "S40": {
  "title": "엔딩 B: 고요",
  "steps": [
   {
    "type": "action",
    "text": "도담이 손을 놓는다. 손가락이 펴지지 않는다. 이음이 하나씩 펴 준다. 큰태엽이 마지막 바퀴를 돈다."
   },
   {
    "type": "line",
    "speaker": "도담",
    "text": "끝났냐."
   },
   {
    "type": "action",
    "text": "제목 화면부터 깔려 있던 느린 쿵 소리가 멎는다. 처음으로 완전한 침묵."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "끝났습니다. 아무도, 늦지 않았습니다."
   },
   {
    "type": "action",
    "text": "쇠못벌. 멈춘 해 질 녘 아래 새 마을이 생긴다. 물레골 사람들이 이삿짐을 푼다. 콩이가 마른 강바닥의 조약돌을 품에 안고 있다."
   },
   {
    "type": "line",
    "speaker": "구월",
    "text": "아무도 안 끌려가는 세상이 이렇게 생겼구먼. ……춥네."
   },
   {
    "type": "action",
    "text": "볕받이. 표은결이 딸을 업고 걷는다. 남색 외투는 벗어 버렸다. 해온이 고개를 든다."
   },
   {
    "type": "line",
    "speaker": "해온",
    "text": "엄마, 동그랗다. 내가 그린 거랑 똑같아."
   },
   {
    "type": "action",
    "text": "고인 강가. 쉼과 딸깍이 나란히 앉아 있다."
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "조용합니다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "너무 조용하지 않습니까."
   },
   {
    "type": "action",
    "text": "쉼은 대답하지 않는다. 화면이 어두워진다. '오늘은 아무도 부르지 않습니다. 내일도.'"
   }
  ]
 },
 "S41": {
  "title": "엔딩 C: 교대",
  "steps": [
   {
    "type": "action",
    "text": "이음이 딸깍 앞에 무릎을 꿇고 앉는다. 눈높이가 같다."
   },
   {
    "type": "choice",
    "options": [
     {
      "kind": "ask",
      "text": "울려 줄래?",
      "effects": {},
      "reply": [
       {
        "type": "action",
        "text": "긴 침묵."
       },
       {
        "type": "line",
        "speaker": "딸깍",
        "text": "안 와도 된다고, 말해도 됩니까?"
       }
      ]
     }
    ]
   },
   {
    "type": "action",
    "text": "딸깍이 스스로 손을 뻗어 맞춤쇠를 받는다. 가슴에 넣는다. 종소리가 한 번, 가락지 끝까지 퍼진다. 헛돌이가 고개를 든다. 부엌에서, 밭에서, 배 위에서 사람들이 고개를 든다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "일어날 시간입니다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "……일어나고 싶으면, 일어나세요."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "굴대입니다. 손이 모자랍니다. 한 끼만 도와주세요. 힘은 기계가 냅니다. 귀만 빌려주시면 됩니다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "싫으면, 더 주무세요. 혼내지 않습니다. 세지도 않겠습니다."
   },
   {
    "type": "action",
    "text": "종소리의 여운이 사라진다. 아무도 오지 않는다. 의자 다섯 개가 비어 있다."
   },
   {
    "type": "action",
    "text": "발소리 하나. 고르지 않은 발소리다. 이어서 둘, 넷. 줄이 맞지 않는다."
   },
   {
    "type": "line",
    "speaker": "구월",
    "text": "문 앞에서 다리가 안 움직일 줄 알았는데. 끌려온 게 아니라 그런가, 움직이네."
   },
   {
    "type": "line",
    "speaker": "배막동",
    "text": "한 끼랬지? 도시락 싸 왔어. 끝나면 먹게."
   },
   {
    "type": "line",
    "speaker": "한솔",
    "text": "줄 잡는 건 좀 합니다. 떨리는 게 손에 오거든요. ……위도 보이네요, 여긴."
   },
   {
    "type": "line",
    "speaker": "받침",
    "text": "깨어나신 분들 중에, 오고 싶다는 분만 모셔 왔어요. 안 온 분들은 안부 전해 달래요."
   },
   {
    "type": "line",
    "speaker": "깨어난 이",
    "text": "앉아서 하는 일이라고 들었습니다. 앉는 것은 이제 잘합니다."
   },
   {
    "type": "line",
    "speaker": "표은결",
    "text": "정시국장이 아니라 표은결로 왔습니다. 몇 번째 차례입니까. ……아니요, 앞당기지 않겠습니다. 순서대로 하겠습니다.",
    "if": [
     [
      {
       "var": "eungyeol_open",
       "op": ">=",
       "value": 2
      }
     ]
    ]
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "저는 40년을 했습니다. 이번 주는 쉬겠습니다.",
    "if": [
     [
      {
       "var": "shwim_open",
       "op": ">=",
       "value": 2
      }
     ]
    ]
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "네. 적어 두겠습니다.",
    "if": [
     [
      {
       "var": "shwim_open",
       "op": ">=",
       "value": 2
      }
     ]
    ]
   },
   {
    "type": "line",
    "speaker": "쉼",
    "text": "……다음 주는, 비워 두십시오. 생각해 보겠습니다. 생각해 본다는 말을, 한번 해 보고 싶었습니다.",
    "if": [
     [
      {
       "var": "shwim_open",
       "op": ">=",
       "value": 2
      }
     ]
    ]
   },
   {
    "type": "line",
    "speaker": "서린",
    "text": "교대표는 제가 짜겠습니다. 이번에는 제가 하고 싶어서 하는 겁니다. 제 이름도 넣었습니다."
   },
   {
    "type": "action",
    "text": "마지막 조립과 감기. 해솥이 밀고 다섯 사람이 듣는다. 박자가 맞는 순간마다 하늘의 덮개가 하나씩 움직인다. 물레골, 바람턱, 쇠못벌, 볕받이에 저녁이 오고, 한낮에 아침이 온다."
   },
   {
    "type": "line",
    "speaker": "해온",
    "text": "시끄러워! 내 말이 맞지? 해는 시끄러운 거야!"
   },
   {
    "type": "action",
    "text": "도담이 쐐기에서 손을 뗀다. 의자에 앉아 바로 잠든다."
   },
   {
    "type": "action",
    "text": "근무표가 벽에 붙는다. 이름이 천천히 올라간다. 마지막 줄. 이음, 내일 점심 전 한 끼."
   },
   {
    "type": "action",
    "text": "물레골의 아침. 햇빛이 침대에 든다. 이음이 먼저 눈을 뜬다. 옆 받침대에서 딸깍이 자고 있다. 이음이 손을 뻗다가, 거둔다."
   },
   {
    "type": "action",
    "text": "딸깍."
   },
   {
    "type": "action",
    "text": "작은 잠꼬대 소리. 화면이 밝아지며 끝난다."
   }
  ]
 },
 "S42": {
  "title": "엔딩 D: 홀로",
  "steps": [
   {
    "type": "action",
    "text": "종소리가 한 번 퍼진다. 여운이 사라진다. 아무도 오지 않는다. 끝까지 오지 않는다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "다들, 주무시는 것 같습니다."
   },
   {
    "type": "action",
    "text": "이음이 의자 하나에 앉는다. 다섯 자리의 손잡이를 줄로 묶어 혼자 잡는다. 큰태엽이 무겁게 감긴다. 하늘이 움직인다. 세상은 살아난다."
   },
   {
    "type": "line",
    "speaker": "도담",
    "text": "이렇게 될까 봐 말 안 한 건데."
   },
   {
    "type": "action",
    "text": "도담이 이음의 어깨에 손을 얹는다. 3년 만에 자유로워진 손이다. 이제 이음의 손이 묶여 있다."
   },
   {
    "type": "action",
    "text": "며칠. 몇 달. 벽에 줄이 늘어난다. 멀리서 사람들이 환하게 산다. 화면이 어두워진다."
   },
   {
    "type": "action",
    "text": "문 두드리는 소리."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "한 끼는, 제가 하겠습니다."
   },
   {
    "type": "line",
    "speaker": "딸깍",
    "text": "그동안 나가서 물어봐 주십시오. 다음 한 끼는 누가 할지. ……늦어도 괜찮습니다."
   },
   {
    "type": "action",
    "text": "제목 화면으로 돌아간다. '이어 하기' 옆에 작은 글씨. '아직 빈자리가 있습니다.'"
   }
  ]
 }
};
