/* FIVE HOME 백엔드 연결 (WebSocket)
 *
 * index.html에서 분리 (2026-11-11). 화면(UI)은 건드리지 않고, 연결 상태와 받은 메시지를 콜백으로 알려 준다.
 * ES 모듈이 아니라 일반 <script>로 불러온다: index.html을 더블클릭(file://)으로 열어도 브라우저가 막지 않게 하려고.
 *
 * 사용 예
 *   const backend = FiveHome.createBackend({
 *     onMessage: msg => { ... },              // 백엔드가 보낸 JSON (apply_command, state_sync 등)
 *     onStatus: (status, url) => { ... },     // 'connecting' | 'open' | 'closed'
 *     onError: (text, data) => { ... },
 *   });
 *   backend.connect('ws://localhost:8765/web');
 *   backend.send({ type: 'apply_result', ... });   // 연결돼 있을 때만 보내고 true
 *   backend.disconnect();
 *
 *   FiveHome.backendUrl.load(기본주소)  // 주소창 ?ws= > 이 브라우저에 저장된 주소 > 기본주소
 *   FiveHome.backendUrl.save(url)
 */
(function (global) {
  'use strict';

  var URL_KEY = 'fivehome.ws';

  function loadUrl(fallback) {
    try {
      var q = new URLSearchParams(global.location.search).get('ws');
      if (q) return q;
    } catch (e) { /* 주소 읽기 실패: 다음 순위로 */ }
    try {
      var saved = global.localStorage.getItem(URL_KEY);
      if (saved) return saved;
    } catch (e) { /* 저장소가 막힌 브라우저 */ }
    return fallback;
  }

  function saveUrl(url) {
    try { global.localStorage.setItem(URL_KEY, url); } catch (e) { /* 저장 못 해도 연결에는 문제 없음 */ }
  }

  function createBackend(handlers) {
    var h = {
      onMessage: (handlers && handlers.onMessage) || function () {},
      onStatus: (handlers && handlers.onStatus) || function () {},
      onError: (handlers && handlers.onError) || function () {},
    };
    var ws = null;

    function connect(url) {
      if (ws) return false;                       // 이미 연결 중이거나 연결됨
      var sock;
      try { sock = new WebSocket(url); } catch (e) { h.onError('주소 오류: ' + e.message); return false; }
      ws = sock;
      h.onStatus('connecting', url);
      sock.onopen = function () { h.onStatus('open', url); };
      sock.onmessage = function (e) {
        var msg;
        try { msg = JSON.parse(e.data); } catch (err) { h.onError('JSON 파싱 오류', e.data); return; }
        h.onMessage(msg);
      };
      sock.onclose = function () {
        if (ws === sock) ws = null;
        h.onStatus('closed', url);
      };
      sock.onerror = function () { h.onError('WebSocket 오류: 주소와 서버 실행 여부를 확인하세요'); };
      return true;
    }

    function disconnect() { if (ws) ws.close(); }
    function isOpen() { return !!ws && ws.readyState === WebSocket.OPEN; }
    function isActive() { return !!ws; }            // 연결하는 중이거나 연결된 상태
    function send(obj) {
      if (!isOpen()) return false;
      ws.send(JSON.stringify(obj));
      return true;
    }

    return { connect: connect, disconnect: disconnect, send: send, isOpen: isOpen, isActive: isActive };
  }

  global.FiveHome = Object.assign(global.FiveHome || {}, {
    createBackend: createBackend,
    backendUrl: { load: loadUrl, save: saveUrl },
  });
})(window);
