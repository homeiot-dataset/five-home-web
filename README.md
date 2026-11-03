# FIVE HOME 웹 시뮬레이터 (Three.js)

브라우저 속 **가상 원룸**에서 음성 명령의 적용 결과를 보여주는 웹입니다.
백엔드에서 `apply_command`를 받아 가상 기기에 적용하고, `apply_result`로 결과를 회신합니다.

- 담당: 최미주
- 규격: 개발문서 4.3절 API04 `apply_command` / API05 `apply_result`
- 상태: 백엔드(`app.main`)와 연동 시험 완료 (보드 → 백엔드 → 웹 → 백엔드 → 앱·보드)

## 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 웹 시뮬레이터 본체 (HTML + Three.js, 파일 하나) |
| `mock_backend.py` | 백엔드 없이 혼자 시험할 때 쓰는 가짜 백엔드 (포트 8766) |

## 실행

`index.html`을 Chrome 또는 Edge로 엽니다. Three.js를 CDN에서 불러오므로 인터넷이 필요합니다.

### 백엔드와 연결

1. 백엔드 PC에서 `python -m app.main` 실행 (백엔드 README 참고)
2. 웹 화면 오른쪽 **기기 시뮬레이터** 탭의 주소칸에 `ws://백엔드PC주소:8765/web` 입력 후 **연결**
   - 같은 PC면 기본값 `ws://localhost:8765/web` 그대로 연결
   - 주소에 붙여 열어도 됨: `index.html?ws=ws://192.168.0.10:8765/web`
   - 끝에 `/web`이 없으면 백엔드가 앱으로 인식하니 꼭 붙이기
3. 연결되면 화면 위에 **백엔드 연결됨**이 표시되고, 보드가 보낸 명령이 방에 바로 적용됩니다.

모든 기기가 같은 Wi-Fi에 있어야 하고, 백엔드 PC 방화벽이 8765 포트를 막지 않아야 합니다.

### 혼자 시험 (백엔드 없이)

```bash
pip install websockets
python mock_backend.py
```
주소칸에 `ws://localhost:8766` 입력 후 **연결**. 예시 명령 7개가 차례로 들어옵니다.

## 가상 기기와 명령

| object | 기기 | 상태 (`device_results[].state`) |
| --- | --- | --- |
| 1 | 조명 | `power` |
| 2 | 에어컨 | `power`, `temperature` 16–30, `fan` 1–4, `mode` 1–3 |
| 3 | 블라인드 | `position` 0–100 (0 = 완전 닫힘) |
| 4 | TV | `power`, `volume` 0–100, `channel` 1–999 |

- `control_device(object, type)`: type 1 = ON/열기, 2 = OFF/닫기
- `control_special_feature(object, type, value)`: 위 표의 값
- `run_scene(scene)`: 1 외출 / 2 수면(에어컨 25℃, 풍량 2) / 3 영화

규격에 맞지 않는 명령은 적용하지 않고 `success:false`와 `error_code`(`INVALID_ARGUMENT`, `INVALID_COMMAND`)로 회신합니다.
이미 처리한 `request_id`는 다시 실행하지 않고 처음 결과를 그대로 보냅니다.

## 원룸 꾸미기 탭

- 방 크기(가로·세로) 입력, 4평·5평·6.5평·8평 프리셋
- 가구 33종 검색해서 넣기·빼기, 끌어서 옮기기, 누르고 있으면 돌리기, 90° 돌리기
- 창문: 누르면 모서리 손잡이로 크기 조절, 가운데를 끌면 위치 이동
- 문·액자·벽걸이 TV: 벽면을 따라서만 이동 (액자·벽걸이 TV는 위아래도 가능)
- 꾸민 배치는 브라우저에 저장, **처음 배치로**로 되돌리기

## 팀 확인 필요

- [ ] 단일 기능(온도·볼륨 등) 변경 시 전원도 켤지 (현재: 켬, 코드의 `SPECIAL_TURNS_ON`)
- [ ] 블라인드 상태 필드 이름: 웹은 개발문서 표 3의 `position`을 쓰고, 백엔드 시험 코드(`tests/fake_clients.py`)는 `openness`를 씀. 하나로 통일 필요
