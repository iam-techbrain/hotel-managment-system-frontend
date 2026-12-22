import { io } from 'socket.io-client';

let socketInstance = null;

function getSocketBaseUrl() {
  const envBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
  if (envBase) {
    return envBase.replace(/\/api\/?$/, '');
  }
  return undefined; // Same-origin (works via Vite proxy in dev and Express in prod)
}

export function getRealtimeSocket() {
  if (socketInstance) return socketInstance;

  const baseUrl = getSocketBaseUrl();
  socketInstance = io(baseUrl, {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    withCredentials: true,
    autoConnect: true,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });

  return socketInstance;
}

export function subscribeRealtimeUpdates(onUpdate, role) {
  const socket = getRealtimeSocket();
  if (role) {
    socket.emit('join:role', role);
  }

  let timer = null;
  const handleUpdate = (payload) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      onUpdate?.(payload);
    }, 150);
  };

  socket.on('pms:update', handleUpdate);

  return () => {
    if (timer) clearTimeout(timer);
    socket.off('pms:update', handleUpdate);
  };
}
