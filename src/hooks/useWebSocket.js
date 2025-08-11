import { useEffect, useRef, useState } from 'react';
import websocketService from '../services/websocketService';

/**
 * Custom hook for WebSocket connections with automatic reconnection
 * @param {Object} options - Configuration options
 * @param {boolean} options.autoConnect - Whether to connect automatically
 * @param {Array} options.events - Array of event names to listen for
 * @param {Function} options.onConnect - Callback when connected
 * @param {Function} options.onDisconnect - Callback when disconnected
 * @param {Function} options.onError - Callback for errors
 * @param {Function} options.onEvent - Callback for all events
 */
export const useWebSocket = (options = {}) => {
  const {
    autoConnect = true,
    events = [],
    onConnect,
    onDisconnect,
    onError,
    onEvent
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const [lastMessage, setLastMessage] = useState(null);
  const unsubscribeRefs = useRef([]);

  // Connect to WebSocket
  const connect = async () => {
    try {
      await websocketService?.connect();
      setIsConnected(true);
      setError(null);
      onConnect?.();
    } catch (err) {
      setError(err?.message);
      setIsConnected(false);
      onError?.(err);
    }
  };

  // Disconnect from WebSocket
  const disconnect = () => {
    websocketService?.disconnect();
    setIsConnected(false);
    cleanup();
    onDisconnect?.();
  };

  // Send message
  const send = (event, data) => {
    websocketService?.send(event, data);
  };

  // Clean up subscriptions
  const cleanup = () => {
    unsubscribeRefs?.current?.forEach(unsubscribe => unsubscribe?.());
    unsubscribeRefs.current = [];
  };

  // Subscribe to specific event
  const subscribe = (eventName, callback) => {
    const unsubscribe = websocketService?.on(eventName, callback);
    unsubscribeRefs?.current?.push(unsubscribe);
    return unsubscribe;
  };

  // Join room
  const joinRoom = (room) => {
    websocketService?.joinRoom(room);
  };

  // Leave room
  const leaveRoom = (room) => {
    websocketService?.leaveRoom(room);
  };

  // Effect for auto-connect
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      cleanup();
      if (autoConnect) {
        disconnect();
      }
    };
  }, [autoConnect]);

  // Effect for event subscriptions
  useEffect(() => {
    if (!isConnected || events?.length === 0) return;

    // Subscribe to specified events
    events?.forEach(eventName => {
      const unsubscribe = websocketService?.on(eventName, (data) => {
        setLastMessage({ event: eventName, data, timestamp: Date.now() });
        onEvent?.(eventName, data);
      });
      unsubscribeRefs?.current?.push(unsubscribe);
    });

    return cleanup;
  }, [isConnected, events, onEvent]);

  // Monitor connection status
  useEffect(() => {
    const checkConnection = () => {
      const connected = websocketService?.isConnected();
      if (connected !== isConnected) {
        setIsConnected(connected);
        if (!connected) {
          onDisconnect?.();
        }
      }
    };

    const interval = setInterval(checkConnection, 1000);
    return () => clearInterval(interval);
  }, [isConnected, onDisconnect]);

  return {
    isConnected,
    error,
    lastMessage,
    connect,
    disconnect,
    send,
    subscribe,
    joinRoom,
    leaveRoom,
    socketId: websocketService?.getSocketId()
  };
};

/**
 * Hook for real-time call monitoring
 */
export const useCallMonitoring = () => {
  const [activeCalls, setActiveCalls] = useState([]);
  const [callMetrics, setCallMetrics] = useState({});

  const { isConnected, subscribe } = useWebSocket({
    autoConnect: true,
    events: ['call:update', 'call:new', 'call:ended', 'metrics:update']
  });

  useEffect(() => {
    if (!isConnected) return;

    // Subscribe to call updates
    const unsubscribeCallUpdate = subscribe('call:update', (data) => {
      setActiveCalls(prev => 
        prev?.map(call => call?.id === data?.id ? { ...call, ...data } : call)
      );
    });

    const unsubscribeCallNew = subscribe('call:new', (data) => {
      setActiveCalls(prev => [...prev, data]);
    });

    const unsubscribeCallEnded = subscribe('call:ended', (data) => {
      setActiveCalls(prev => prev?.filter(call => call?.id !== data?.callId));
    });

    const unsubscribeMetrics = subscribe('metrics:update', (data) => {
      setCallMetrics(prev => ({ ...prev, ...data }));
    });

    return () => {
      unsubscribeCallUpdate();
      unsubscribeCallNew();
      unsubscribeCallEnded();
      unsubscribeMetrics();
    };
  }, [isConnected, subscribe]);

  return {
    activeCalls,
    callMetrics,
    isConnected
  };
};

/**
 * Hook for lead qualification monitoring
 */
export const useLeadMonitoring = () => {
  const [qualifiedLeads, setQualifiedLeads] = useState([]);
  const [leadMetrics, setLeadMetrics] = useState({});

  const { isConnected, subscribe } = useWebSocket({
    autoConnect: true,
    events: ['lead:qualified', 'lead:updated', 'metrics:leads']
  });

  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeLeadQualified = subscribe('lead:qualified', (data) => {
      setQualifiedLeads(prev => [data, ...prev?.slice(0, 9)]); // Keep only 10 recent
    });

    const unsubscribeLeadUpdated = subscribe('lead:updated', (data) => {
      setQualifiedLeads(prev =>
        prev?.map(lead => lead?.id === data?.id ? { ...lead, ...data } : lead)
      );
    });

    const unsubscribeLeadMetrics = subscribe('metrics:leads', (data) => {
      setLeadMetrics(prev => ({ ...prev, ...data }));
    });

    return () => {
      unsubscribeLeadQualified();
      unsubscribeLeadUpdated();
      unsubscribeLeadMetrics();
    };
  }, [isConnected, subscribe]);

  return {
    qualifiedLeads,
    leadMetrics,
    isConnected
  };
};

export default useWebSocket;