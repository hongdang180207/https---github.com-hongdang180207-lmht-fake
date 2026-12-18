(function () {
  'use strict';

  const ROOM_PREFIX = 'dautruong-lm-1v1-';
  const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const PEER_URLS = [
    'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',
    'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
  ];
  const PEER_OPTS = {
    debug: 0,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun.cloudflare.com:3478' }
      ]
    }
  };

  let peerLoadPromise = null;
  let peer = null;
  let conn = null;
  let role = 'none'; // 'none' | 'host' | 'client'
  let status = 'idle'; // 'idle' | 'loading' | 'waiting' | 'connecting' | 'connected' | 'error'
  let roomCode = '';
  let lastError = '';
  let connectTimer = null;
  let sessionSeq = 0;
  let msgHandler = null;
  let statusHandler = null;

  function genCode(len = 6) {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    return out;
  }

  function parseRoomInput(raw) {
    if (!raw) return '';
    let s = String(raw).trim();
    if (!s) return '';
    if (s.includes('room=')) {
      const m = s.match(/[?&]room=([^&#]+)/i);
      if (m && m[1]) {
        try { s = decodeURIComponent(m[1]); } catch (_) { s = m[1]; }
      }
    }
    if (s.toLowerCase().startsWith(ROOM_PREFIX)) {
      s = s.slice(ROOM_PREFIX.length);
    }
    return s.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 12);
  }

  function getUrlRoomCode() {
    try {
      const qs = new URLSearchParams(window.location.search || '');
      return parseRoomInput(qs.get('room') || '');
    } catch (_) {
      return '';
    }
  }

  function buildShareUrl(code) {
    const clean = parseRoomInput(code || roomCode);
    try {
      const proto = window.location.protocol;
      if (proto === 'http:' || proto === 'https:') {
        return {
          url: `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(clean)}`,
          isHttp: true
        };
      }
    } catch (_) {}
    return { url: clean, isHttp: false };
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error('Copy failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function loadScriptWithTimeout(url, timeoutMs) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        script.remove();
        reject(new Error('Timeout loading ' + url));
      }, timeoutMs);
      script.src = url;
      script.async = true;
      script.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (typeof window.Peer === 'function') resolve(window.Peer);
        else reject(new Error('Peer constructor missing'));
      };
      script.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        script.remove();
        reject(new Error('Failed loading ' + url));
      };
      document.head.appendChild(script);
    });
  }

  function ensurePeerJS() {
    if (typeof window.Peer === 'function') return Promise.resolve(window.Peer);
    if (peerLoadPromise) return peerLoadPromise;
    peerLoadPromise = (async () => {
      let lastErr = null;
      for (const url of PEER_URLS) {
        try {
          return await loadScriptWithTimeout(url, 10000);
        } catch (err) {
          lastErr = err;
        }
      }
      peerLoadPromise = null;
      throw lastErr || new Error('Không tải được thư viện PeerJS');
    })();
    return peerLoadPromise;
  }

  function mapPeerError(err) {
    const type = err && err.type ? String(err.type) : '';
    if (type === 'peer-unavailable') return 'Không tìm thấy phòng hoặc chủ phòng đã thoát.';
    if (type === 'unavailable-id') return 'Mã phòng đang được sử dụng, vui lòng thử lại.';
    if (type === 'network') return 'Lỗi kết nối mạng / WebRTC (kiểm tra mạng hoặc thử Wi-Fi khác).';
    if (type === 'server-error' || type === 'socket-error' || type === 'socket-closed') {
      return 'Không thể kết nối máy chủ trung gian PeerJS.';
    }
    if (type === 'webrtc') return 'Kết nối WebRTC bị chặn hoặc mất tín hiệu.';
    return (err && err.message) ? err.message : 'Lỗi kết nối không xác định.';
  }

  function emitStatus(text, kind) {
    if (statusHandler) {
      try {
        statusHandler(getState(), text || '', kind || '');
      } catch (_) {}
    }
  }

  function clearConnectTimer() {
    if (connectTimer) {
      clearTimeout(connectTimer);
      connectTimer = null;
    }
  }

  function cleanupNetwork() {
    sessionSeq++;
    clearConnectTimer();
    if (conn) {
      try { conn.close(); } catch (_) {}
      conn = null;
    }
    if (peer) {
      try { peer.destroy(); } catch (_) {}
      peer = null;
    }
    role = 'none';
    status = 'idle';
    roomCode = '';
    lastError = '';
  }

  function leave() {
    const hadSession = role !== 'none' || status !== 'idle' || peer !== null || conn !== null;
    cleanupNetwork();
    if (hadSession) emitStatus('', '');
  }

  function bindConnection(c, seq, isHostSide) {
    let opened = false;
    const onOpen = () => {
      if (seq !== sessionSeq || opened) return;
      opened = true;
      clearConnectTimer();
      conn = c;
      status = 'connected';
      lastError = '';
      emitStatus(isHostSide ? 'Đã kết nối! Bạn là Đội Xanh.' : 'Đã kết nối! Bạn là Đội Đỏ.', 'connected');
    };

    c.on('data', data => {
      if (seq !== sessionSeq) return;
      if (data && data.t === 'full') {
        lastError = 'Phòng đã đầy (đủ 2 người chơi).';
        status = 'error';
        clearConnectTimer();
        try { c.close(); } catch (_) {}
        if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
        conn = null;
        role = 'none';
        roomCode = '';
        emitStatus(lastError, 'error');
        return;
      }
      if (msgHandler) msgHandler(data);
    });

    c.on('close', () => {
      if (seq !== sessionSeq) return;
      clearConnectTimer();
      if (conn === c) conn = null;
      if (isHostSide && peer && !peer.destroyed) {
        status = 'waiting';
        emitStatus('Đối thủ đã thoát. Đang chờ người chơi mới...', 'waiting');
      } else if (!isHostSide && status !== 'error') {
        cleanupNetwork();
        status = 'error';
        lastError = 'Mất kết nối với chủ phòng.';
        emitStatus(lastError, 'error');
      }
    });

    c.on('error', err => {
      if (seq !== sessionSeq) return;
      clearConnectTimer();
      lastError = mapPeerError(err);
      status = 'error';
      emitStatus(lastError, 'error');
    });

    if (c.open) onOpen();
    else c.on('open', onOpen);
  }

  async function createRoom(opts = {}) {
    cleanupNetwork();
    msgHandler = opts.onMessage || null;
    statusHandler = opts.onStatus || null;
    const seq = ++sessionSeq;
    role = 'host';
    status = 'loading';
    emitStatus('Đang khởi tạo phòng...', 'waiting');

    try {
      const PeerCtor = await ensurePeerJS();
      if (seq !== sessionSeq) return;

      const attemptCreate = (triesLeft) => {
        if (seq !== sessionSeq) return;
        const code = genCode(6);
        roomCode = code;
        const p = new PeerCtor(ROOM_PREFIX + code, PEER_OPTS);
        peer = p;

        p.on('open', () => {
          if (seq !== sessionSeq) return;
          status = 'waiting';
          lastError = '';
          emitStatus('Đang chờ bạn vào phòng...', 'waiting');
        });

        p.on('connection', c => {
          if (seq !== sessionSeq) {
            try { c.close(); } catch (_) {}
            return;
          }
          if (conn && conn.open) {
            const sendFull = () => {
              try { c.send({ t: 'full' }); } catch (_) {}
              setTimeout(() => { try { c.close(); } catch (_) {} }, 100);
            };
            if (c.open) sendFull();
            else c.on('open', sendFull);
            return;
          }
          bindConnection(c, seq, true);
        });

        p.on('error', err => {
          if (seq !== sessionSeq) return;
          if (err && err.type === 'unavailable-id' && triesLeft > 0) {
            try { p.destroy(); } catch (_) {}
            peer = null;
            attemptCreate(triesLeft - 1);
            return;
          }
          lastError = mapPeerError(err);
          status = 'error';
          emitStatus(lastError, 'error');
        });
      };

      attemptCreate(2);
    } catch (err) {
      if (seq !== sessionSeq) return;
      role = 'none';
      roomCode = '';
      status = 'error';
      lastError = 'Không tải được kết nối mạng (cần Internet để tạo phòng).';
      emitStatus(lastError, 'error');
    }
  }

  async function joinRoom(rawInput, opts = {}) {
    const code = parseRoomInput(rawInput);
    msgHandler = opts.onMessage || msgHandler;
    statusHandler = opts.onStatus || statusHandler;
    if (code.length < 4) {
      status = 'error';
      lastError = 'Vui lòng nhập mã phòng hợp lệ (6 ký tự).';
      emitStatus(lastError, 'error');
      return;
    }

    cleanupNetwork();
    msgHandler = opts.onMessage || null;
    statusHandler = opts.onStatus || null;
    const seq = ++sessionSeq;
    role = 'client';
    roomCode = code;
    status = 'connecting';
    emitStatus(`Đang kết nối phòng ${code}...`, 'waiting');

    try {
      const PeerCtor = await ensurePeerJS();
      if (seq !== sessionSeq) return;

      const p = new PeerCtor(PEER_OPTS);
      peer = p;

      connectTimer = setTimeout(() => {
        if (seq !== sessionSeq || status === 'connected') return;
        cleanupNetwork();
        status = 'error';
        lastError = 'Hết thời gian kết nối tới chủ phòng (kiểm tra mã hoặc mạng).';
        emitStatus(lastError, 'error');
      }, 12000);

      p.on('open', () => {
        if (seq !== sessionSeq) return;
        const c = p.connect(ROOM_PREFIX + code, { reliable: true, serialization: 'json' });
        conn = c;
        bindConnection(c, seq, false);
      });

      p.on('error', err => {
        if (seq !== sessionSeq) return;
        clearConnectTimer();
        const msg = mapPeerError(err);
        cleanupNetwork();
        status = 'error';
        lastError = msg;
        emitStatus(lastError, 'error');
      });
    } catch (err) {
      if (seq !== sessionSeq) return;
      clearConnectTimer();
      cleanupNetwork();
      status = 'error';
      lastError = 'Không tải được kết nối mạng (cần Internet để vào phòng).';
      emitStatus(lastError, 'error');
    }
  }

  function send(msg) {
    if (!conn || status !== 'connected') return false;
    try {
      conn.send(msg);
      return true;
    } catch (_) {
      return false;
    }
  }

  function getState() {
    return {
      role,
      status,
      roomCode,
      connected: status === 'connected',
      error: lastError
    };
  }

  window.addEventListener('beforeunload', leave);

  window.GameNet = {
    getState,
    createRoom,
    joinRoom,
    send,
    leave,
    parseRoomInput,
    getUrlRoomCode,
    buildShareUrl,
    copyText
  };
})();
