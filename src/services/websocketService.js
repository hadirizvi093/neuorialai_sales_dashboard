import { io } from 'socket.io-client';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.isConnecting = false;
  }

  connect() {
    if (this.socket?.connected || this.isConnecting) {
      return Promise.resolve();
    }

    this.isConnecting = true;
    const wsUrl = import.meta.env?.VITE_REALTIME_ENDPOINT || 'ws://localhost:3001';
    
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(wsUrl, {
          transports: ['websocket', 'polling'],
          upgrade: true,
          rememberUpgrade: true,
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          timeout: 20000
        });

        this.socket.on('connect', () => {
          console.log('WebSocket connected successfully');
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          resolve();
        });

        this.socket.on('disconnect', (reason) => {
          console.log('WebSocket disconnected:', reason);
          this.isConnecting = false;
        });

        this.socket.on('connect_error', (error) => {
          console.error('WebSocket connection error:', error?.message);
          this.isConnecting = false;
          this.reconnectAttempts++;
          
          if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            reject(new Error(`Failed to connect after ${this.maxReconnectAttempts} attempts`));
          }
        });

        this.socket.on('reconnect', (attemptNumber) => {
          console.log(`WebSocket reconnected after ${attemptNumber} attempts`);
          this.reconnectAttempts = 0;
        });

        // Set up event listeners
        this.setupEventListeners();
        
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  setupEventListeners() {
    if (!this.socket) return;

    // Live call data events
    this.socket?.on('call:update', (data) => {
      this.emit('call:update', data);
    });

    this.socket?.on('call:new', (data) => {
      this.emit('call:new', data);
    });

    this.socket?.on('call:ended', (data) => {
      this.emit('call:ended', data);
    });

    // Real-time metrics events
    this.socket?.on('metrics:update', (data) => {
      this.emit('metrics:update', data);
    });

    // Lead qualification events
    this.socket?.on('lead:qualified', (data) => {
      this.emit('lead:qualified', data);
    });

    // System health events
    this.socket?.on('system:health', (data) => {
      this.emit('system:health', data);
    });
  }

  // Subscribe to events
  on(event, callback) {
    if (!this.listeners?.has(event)) {
      this.listeners?.set(event, new Set());
    }
    this.listeners?.get(event)?.add(callback);

    // Return unsubscribe function
    return () => this.off(event, callback);
  }

  // Unsubscribe from events
  off(event, callback) {
    const eventListeners = this.listeners?.get(event);
    if (eventListeners) {
      eventListeners?.delete(callback);
      if (eventListeners?.size === 0) {
        this.listeners?.delete(event);
      }
    }
  }

  // Emit events to listeners
  emit(event, data) {
    const eventListeners = this.listeners?.get(event);
    if (eventListeners) {
      eventListeners?.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  // Send data to server
  send(event, data) {
    if (this.socket?.connected) {
      this.socket?.emit(event, data);
    } else {
      console.warn('WebSocket not connected. Cannot send data.');
    }
  }

  // Join specific rooms
  joinRoom(room) {
    this.send('join:room', { room });
  }

  leaveRoom(room) {
    this.send('leave:room', { room });
  }

  // Disconnect
  disconnect() {
    if (this.socket) {
      this.socket?.disconnect();
      this.socket = null;
    }
    this.listeners?.clear();
    this.reconnectAttempts = 0;
    this.isConnecting = false;
  }

  // Get connection status
  isConnected() {
    return this.socket?.connected || false;
  }

  // Get socket ID
  getSocketId() {
    return this.socket?.id || null;
  }
}

// Create singleton instance
const websocketService = new WebSocketService();

export default websocketService;