"""FIVE HOME 웹 시뮬레이터 연결 시험용 가짜 백엔드.

웹이 접속하면 apply_command 예시를 2초 간격으로 보내고, 웹이 돌려준 apply_result를 출력한다.
실행: pip install websockets  →  python mock_backend.py
웹 페이지 주소창에 ws://localhost:8766 을 넣고 '연결'을 누른다.
(기존 앱 테스트 서버가 8765를 쓰므로 겹치지 않게 8766 사용)
"""
import asyncio
import json
import uuid

import websockets

PORT = 8766

COMMANDS = [
    ("control_device", {"object": 1, "type": 1}),                     # 조명 ON
    ("control_special_feature", {"object": 2, "type": 1, "value": 23}),  # 에어컨 23도
    ("control_special_feature", {"object": 3, "type": 1, "value": 50}),  # 블라인드 50%
    ("control_special_feature", {"object": 4, "type": 2, "value": 7}),   # TV 채널 7
    ("run_scene", {"scene": 3}),                                        # 영화 모드
    ("control_special_feature", {"object": 2, "type": 1, "value": 35}),  # 범위 초과 -> 거부돼야 함
    ("run_scene", {"scene": 2}),                                        # 수면 모드
]


async def handler(ws, path=None):
    print("웹 연결됨")
    for function, arguments in COMMANDS:
        msg = {
            "type": "apply_command",
            "schema_version": "1.0",
            "request_id": str(uuid.uuid4()),
            "command": {"function": function, "arguments": arguments},
        }
        await ws.send(json.dumps(msg, ensure_ascii=False))
        print("보냄:", function, arguments)
        try:
            reply = await asyncio.wait_for(ws.recv(), timeout=5)
            print("받음:", reply)
        except asyncio.TimeoutError:
            print("TIMEOUT: 웹 결과 없음")
        await asyncio.sleep(2)
    print("예시 명령 전송 끝")
    await ws.wait_closed()


async def main():
    async with websockets.serve(handler, "0.0.0.0", PORT):
        print(f"ws://localhost:{PORT} 에서 대기 중")
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())
