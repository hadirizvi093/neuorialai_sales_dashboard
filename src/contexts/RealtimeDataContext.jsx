import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import websocketService from '../services/websocketService';
import apiService from '../services/apiService';

// Initial state
const initialState = {
  // Connection status
  isConnected: false,
  connectionError: null,
  
  // Live calls data
  activeCalls: [],
  callsLoading: false,
  
  // Real-time metrics
  metrics: {
    activeCalls: 0,
    totalCallsToday: 0,
    qualifiedLeads: 0,
    avgResponseTime: 0,
    conversionRate: 0,
    systemHealth: 'healthy'
  },
  metricsLoading: false,
  
  // Recent activity
  recentLeads: [],
  recentLeadsLoading: false,
  
  // Notifications
  notifications: [],
  
  // Last update timestamp
  lastUpdate: null
};

// Action types
const ActionTypes = {
  SET_CONNECTION_STATUS: 'SET_CONNECTION_STATUS',
  SET_CONNECTION_ERROR: 'SET_CONNECTION_ERROR',
  SET_ACTIVE_CALLS: 'SET_ACTIVE_CALLS',
  UPDATE_CALL: 'UPDATE_CALL',
  ADD_CALL: 'ADD_CALL',
  REMOVE_CALL: 'REMOVE_CALL',
  SET_CALLS_LOADING: 'SET_CALLS_LOADING',
  SET_METRICS: 'SET_METRICS',
  UPDATE_METRICS: 'UPDATE_METRICS',
  SET_METRICS_LOADING: 'SET_METRICS_LOADING',
  SET_RECENT_LEADS: 'SET_RECENT_LEADS',
  ADD_QUALIFIED_LEAD: 'ADD_QUALIFIED_LEAD',
  SET_RECENT_LEADS_LOADING: 'SET_RECENT_LEADS_LOADING',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  UPDATE_LAST_UPDATE: 'UPDATE_LAST_UPDATE'
};

// Reducer function
function realtimeDataReducer(state, action) {
  switch (action?.type) {
    case ActionTypes?.SET_CONNECTION_STATUS:
      return {
        ...state,
        isConnected: action?.payload,
        connectionError: action?.payload ? null : state?.connectionError
      };
      
    case ActionTypes?.SET_CONNECTION_ERROR:
      return {
        ...state,
        connectionError: action?.payload,
        isConnected: false
      };
      
    case ActionTypes?.SET_ACTIVE_CALLS:
      return {
        ...state,
        activeCalls: action?.payload,
        callsLoading: false,
        lastUpdate: Date.now()
      };
      
    case ActionTypes?.UPDATE_CALL:
      return {
        ...state,
        activeCalls: state?.activeCalls?.map(call =>
          call?.id === action?.payload?.id
            ? { ...call, ...action?.payload }
            : call
        ),
        lastUpdate: Date.now()
      };
      
    case ActionTypes?.ADD_CALL:
      return {
        ...state,
        activeCalls: [...state?.activeCalls, action?.payload],
        lastUpdate: Date.now()
      };
      
    case ActionTypes?.REMOVE_CALL:
      return {
        ...state,
        activeCalls: state?.activeCalls?.filter(call => call?.id !== action?.payload),
        lastUpdate: Date.now()
      };
      
    case ActionTypes?.SET_CALLS_LOADING:
      return {
        ...state,
        callsLoading: action?.payload
      };
      
    case ActionTypes?.SET_METRICS:
      return {
        ...state,
        metrics: { ...state?.metrics, ...action?.payload },
        metricsLoading: false,
        lastUpdate: Date.now()
      };
      
    case ActionTypes?.UPDATE_METRICS:
      return {
        ...state,
        metrics: { ...state?.metrics, ...action?.payload },
        lastUpdate: Date.now()
      };
      
    case ActionTypes?.SET_METRICS_LOADING:
      return {
        ...state,
        metricsLoading: action?.payload
      };
      
    case ActionTypes?.SET_RECENT_LEADS:
      return {
        ...state,
        recentLeads: action?.payload,
        recentLeadsLoading: false,
        lastUpdate: Date.now()
      };
      
    case ActionTypes?.ADD_QUALIFIED_LEAD:
      return {
        ...state,
        recentLeads: [action?.payload, ...state?.recentLeads?.slice(0, 9)],
        lastUpdate: Date.now()
      };
      
    case ActionTypes?.SET_RECENT_LEADS_LOADING:
      return {
        ...state,
        recentLeadsLoading: action?.payload
      };
      
    case ActionTypes?.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [action?.payload, ...state?.notifications]
      };
      
    case ActionTypes?.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state?.notifications?.filter(notif => notif?.id !== action?.payload)
      };
      
    case ActionTypes?.UPDATE_LAST_UPDATE:
      return {
        ...state,
        lastUpdate: Date.now()
      };
      
    default:
      return state;
  }
}

// Create context
const RealtimeDataContext = createContext();

// Provider component
export const RealtimeDataProvider = ({ children }) => {
  const [state, dispatch] = useReducer(realtimeDataReducer, initialState);
  const reconnectTimeoutRef = useRef(null);
  const dataFetchIntervalRef = useRef(null);

  // Initialize connection and data fetching
  useEffect(() => {
    let isMounted = true;

    const initializeRealtimeData = async () => {
      try {
        // Connect to WebSocket service
        await websocketService?.connect();
        if (isMounted) {
          dispatch({ type: ActionTypes?.SET_CONNECTION_STATUS, payload: true });
        }
      } catch (error) {
        console.error('Failed to initialize realtime connection:', error);
        if (isMounted) {
          dispatch({ type: ActionTypes?.SET_CONNECTION_ERROR, payload: error?.message });
        }
      }
    };

    initializeRealtimeData();

    return () => {
      isMounted = false;
      if (reconnectTimeoutRef?.current) {
        clearTimeout(reconnectTimeoutRef?.current);
      }
      if (dataFetchIntervalRef?.current) {
        clearInterval(dataFetchIntervalRef?.current);
      }
    };
  }, []);

  // Set up WebSocket event listeners
  useEffect(() => {
    if (!state?.isConnected) return;

    // Call update events
    const unsubscribeCallUpdate = websocketService?.on('call:update', (data) => {
      dispatch({ type: ActionTypes?.UPDATE_CALL, payload: data });
    });

    const unsubscribeCallNew = websocketService?.on('call:new', (data) => {
      dispatch({ type: ActionTypes?.ADD_CALL, payload: data });
    });

    const unsubscribeCallEnded = websocketService?.on('call:ended', (data) => {
      dispatch({ type: ActionTypes?.REMOVE_CALL, payload: data?.callId });
    });

    // Metrics update events
    const unsubscribeMetricsUpdate = websocketService?.on('metrics:update', (data) => {
      dispatch({ type: ActionTypes?.UPDATE_METRICS, payload: data });
    });

    // Lead qualification events
    const unsubscribeLeadQualified = websocketService?.on('lead:qualified', (data) => {
      dispatch({ type: ActionTypes?.ADD_QUALIFIED_LEAD, payload: data });
      
      // Add notification
      dispatch({
        type: ActionTypes?.ADD_NOTIFICATION,
        payload: {
          id: `lead_${data?.id}_${Date.now()}`,
          type: 'qualified_lead',
          priority: 'high',
          title: 'New Qualified Lead',
          message: `${data?.contactName} from ${data?.businessName} qualified with ${data?.qualificationScore}% score`,
          timestamp: new Date(),
          read: false,
          showAsToast: true
        }
      });
    });

    return () => {
      unsubscribeCallUpdate();
      unsubscribeCallNew();
      unsubscribeCallEnded();
      unsubscribeMetricsUpdate();
      unsubscribeLeadQualified();
    };
  }, [state?.isConnected]);

  // Fetch initial data
  useEffect(() => {
    if (!state?.isConnected) return;

    let isMounted = true;

    const fetchInitialData = async () => {
      try {
        // Fetch active calls
        dispatch({ type: ActionTypes?.SET_CALLS_LOADING, payload: true });
        const activeCalls = await apiService?.getActiveCalls();
        if (isMounted) {
          dispatch({ type: ActionTypes?.SET_ACTIVE_CALLS, payload: activeCalls || [] });
        }

        // Fetch metrics
        dispatch({ type: ActionTypes?.SET_METRICS_LOADING, payload: true });
        const metrics = await apiService?.getRealTimeMetrics();
        if (isMounted) {
          dispatch({ type: ActionTypes?.SET_METRICS, payload: metrics || {} });
        }

        // Fetch recent leads
        dispatch({ type: ActionTypes?.SET_RECENT_LEADS_LOADING, payload: true });
        const recentLeads = await apiService?.getRecentLeads(10);
        if (isMounted) {
          dispatch({ type: ActionTypes?.SET_RECENT_LEADS, payload: recentLeads || [] });
        }

      } catch (error) {
        console.error('Failed to fetch initial data:', error);
        if (isMounted) {
          dispatch({ type: ActionTypes?.SET_CALLS_LOADING, payload: false });
          dispatch({ type: ActionTypes?.SET_METRICS_LOADING, payload: false });
          dispatch({ type: ActionTypes?.SET_RECENT_LEADS_LOADING, payload: false });
        }
      }
    };

    fetchInitialData();

    // Set up periodic data refresh (fallback for WebSocket failures)
    dataFetchIntervalRef.current = setInterval(() => {
      fetchInitialData();
    }, 30000); // Refresh every 30 seconds

    return () => {
      isMounted = false;
      if (dataFetchIntervalRef?.current) {
        clearInterval(dataFetchIntervalRef?.current);
      }
    };
  }, [state?.isConnected]);

  // Context actions
  const actions = {
    // Connection management
    reconnect: async () => {
      try {
        await websocketService?.connect();
        dispatch({ type: ActionTypes?.SET_CONNECTION_STATUS, payload: true });
      } catch (error) {
        dispatch({ type: ActionTypes?.SET_CONNECTION_ERROR, payload: error?.message });
      }
    },

    // Call management
    initiateCall: async (callData) => {
      try {
        const result = await apiService?.initiateCall(callData);
        return result;
      } catch (error) {
        console.error('Failed to initiate call:', error);
        throw error;
      }
    },

    endCall: async (callId) => {
      try {
        await apiService?.endCall(callId);
        dispatch({ type: ActionTypes?.REMOVE_CALL, payload: callId });
      } catch (error) {
        console.error('Failed to end call:', error);
        throw error;
      }
    },

    // Lead management
    updateLeadStatus: async (leadId, status) => {
      try {
        await apiService?.updateLeadStatus(leadId, status);
        // Update local state if needed
        dispatch({ type: ActionTypes?.UPDATE_LAST_UPDATE });
      } catch (error) {
        console.error('Failed to update lead status:', error);
        throw error;
      }
    },

    // Notification management
    addNotification: (notification) => {
      dispatch({
        type: ActionTypes?.ADD_NOTIFICATION,
        payload: {
          id: `notif_${Date.now()}`,
          timestamp: new Date(),
          read: false,
          ...notification
        }
      });
    },

    removeNotification: (notificationId) => {
      dispatch({ type: ActionTypes?.REMOVE_NOTIFICATION, payload: notificationId });
    },

    // Manual refresh
    refreshData: async () => {
      dispatch({ type: ActionTypes?.UPDATE_LAST_UPDATE });
    }
  };

  return (
    <RealtimeDataContext.Provider
      value={{
        ...state,
        actions
      }}
    >
      {children}
    </RealtimeDataContext.Provider>
  );
};

// Hook to use the context
export const useRealtimeData = () => {
  const context = useContext(RealtimeDataContext);
  if (!context) {
    throw new Error('useRealtimeData must be used within a RealtimeDataProvider');
  }
  return context;
};

export default RealtimeDataContext;