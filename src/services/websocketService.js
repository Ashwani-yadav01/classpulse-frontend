import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { getAuthToken } from './authStorage';

const DEFAULT_WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

/**
 * Robust WebSocket/STOMP connection manager for ClassPulse.
 */
export class WebSocketManager {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.subscriptions = new Map(); // key -> stompSubscription
    this.listeners = new Map(); // topic -> Set(callbacks)
    this.connectionStateListeners = new Set();
    this.credentials = null; // { teacherToken, teacherKey, participantToken }
  }

  /**
   * Subscribe to connection status changes (connected/disconnected/error).
   */
  onConnectionChange(callback) {
    this.connectionStateListeners.add(callback);
    callback(this.isConnected);
    return () => this.connectionStateListeners.delete(callback);
  }

  notifyConnectionState(state) {
    this.isConnected = state;
    this.connectionStateListeners.forEach((cb) => {
      try {
        cb(state);
      } catch (err) {
        console.error('Error in connection state listener:', err);
      }
    });
  }

  /**
   * Connect to WebSocket broker using SockJS and STOMP.
   * @param {{ teacherToken?: string, teacherKey?: string, participantToken?: string }} credentials
   * @param {string} [customWsUrl]
   */
  connect(credentials, customWsUrl = DEFAULT_WS_URL) {
    // If already active with the same credentials, return
    if (this.client && this.client.active && JSON.stringify(this.credentials) === JSON.stringify(credentials)) {
      return;
    }

    if (this.client) {
      this.disconnect();
    }

    this.credentials = credentials;
    const connectHeaders = {};
    const authToken = credentials?.authToken !== undefined ? credentials.authToken : getAuthToken();
    if (authToken && authToken.trim()) {
      connectHeaders['Authorization'] = `Bearer ${authToken.trim()}`;
    }
    if (credentials?.teacherKey && credentials.teacherKey.trim()) {
      connectHeaders['X-Teacher-Key'] = credentials.teacherKey.trim();
    }
    if (credentials?.teacherToken && credentials.teacherToken.trim()) {
      connectHeaders['X-Teacher-Token'] = credentials.teacherToken.trim();
    }
    if (credentials?.participantToken && credentials.participantToken.trim()) {
      connectHeaders['X-Participant-Token'] = credentials.participantToken.trim();
    }

    // Backend requires at least one authentication header (JWT, master key, teacher token, or participant token)
    if (Object.keys(connectHeaders).length === 0) {
      return;
    }

    this.client = new Client({
      webSocketFactory: () => new SockJS(customWsUrl),
      connectHeaders,
      debug: (_str) => {
        // Uncomment during local deep debugging if needed
        // console.debug('[STOMP]', _str);
      },
      reconnectDelay: 4000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        this.notifyConnectionState(true);
        // Resubscribe to all active topics on reconnect
        this.resubscribeAll();
      },
      onDisconnect: () => {
        this.notifyConnectionState(false);
      },
      onStompError: (frame) => {
        console.error('STOMP Error:', frame.headers['message'], frame.body);
        this.notifyConnectionState(false);
      },
      onWebSocketClose: () => {
        this.notifyConnectionState(false);
      },
    });

    this.client.activate();
  }

  /**
   * Subscribe to a specific topic and register a message callback.
   * @param {string} topic
   * @param {(event: any) => void} callback
   * @returns {() => void} unsubscribe function
   */
  subscribe(topic, callback) {
    if (!this.listeners.has(topic)) {
      this.listeners.set(topic, new Set());
    }
    this.listeners.get(topic).add(callback);

    if (this.isConnected && this.client?.connected && !this.subscriptions.has(topic)) {
      this.performSubscription(topic);
    }

    // Return cleanup function
    return () => {
      const topicListeners = this.listeners.get(topic);
      if (topicListeners) {
        topicListeners.delete(callback);
        if (topicListeners.size === 0) {
          this.listeners.delete(topic);
          const sub = this.subscriptions.get(topic);
          if (sub) {
            try {
              sub.unsubscribe();
            } catch (err) {
              console.warn('Error unsubscribing from topic', topic, err);
            }
            this.subscriptions.delete(topic);
          }
        }
      }
    };
  }

  performSubscription(topic) {
    if (!this.client || !this.client.connected) return;

    try {
      const sub = this.client.subscribe(topic, (message) => {
        try {
          const payload = JSON.parse(message.body);
          const callbacks = this.listeners.get(topic);
          if (callbacks) {
            callbacks.forEach((cb) => cb(payload));
          }
        } catch (err) {
          console.error('Failed to parse websocket message for topic:', topic, err);
        }
      });
      this.subscriptions.set(topic, sub);
    } catch (err) {
      console.error('Failed to subscribe to topic:', topic, err);
    }
  }

  resubscribeAll() {
    this.subscriptions.clear();
    for (const topic of this.listeners.keys()) {
      this.performSubscription(topic);
    }
  }

  /**
   * Disconnect cleanly.
   */
  disconnect() {
    if (this.client) {
      try {
        this.subscriptions.forEach((sub) => sub.unsubscribe());
        this.subscriptions.clear();
        this.client.deactivate();
      } catch (err) {
        console.warn('Error deactivating client:', err);
      }
      this.client = null;
    }
    this.isConnected = false;
    this.notifyConnectionState(false);
  }
}

// Export singleton instance
export const wsService = new WebSocketManager();
