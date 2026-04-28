import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { Message } from '../models/message.inteface';
import { environment } from '../environments/environment';
import { SettingsService } from './settings.service';

interface AsyncClientConfig {
  socket_url: string;
  sse_url: string;
  channel_ref: string;
  channel_secret: string;
  heartbeat_interval: number;
  maxReconnectAttempts: number;
}

@Injectable({
  providedIn: 'root',
})
export class AsyncClientService {
  private getEventFromAsyncDataflow = new Subject<Message>();
  public eventRecived$ = this.getEventFromAsyncDataflow.asObservable();
  private ws?: WebSocket;
  private sse?: EventSource;
  private channel_ref: string = '';
  private channel_secret: string = '';
  private connectedState = false;

  constructor(private http: HttpClient, private settingsProvider: SettingsService) { }

  public getCredentials(user_ref: string) {
    const settings = this.settingsProvider.load();
    const url = this.normalizeApiUrl(`${environment.servers[settings.server].api_business}/credentials`);

    this.http
      .get(url, { params: { user_ref } })
      .subscribe((res: any) => {
        this.channel_ref = res.channelRef;
        this.channel_secret = res.channelSecret;
        this.initChannel(this.channel_ref, this.channel_secret);
      });
  }

  public connected(): boolean {
    return this.connectedState;
  }

  private normalizeApiUrl(url: string) {
    if (location.protocol === 'https:') {
      return url.replace('http://', 'https://');
    }

    return url;
  }

  private initChannel(channel_ref: string, channel_secret: string) {
    const settings = this.settingsProvider.load();
    const config: AsyncClientConfig = {
      socket_url: environment.servers[settings.server].socket_url_async,
      sse_url: environment.servers[settings.server].sse_url_async,
      channel_ref,
      channel_secret,
      heartbeat_interval: settings.heartbeatDelay,
      maxReconnectAttempts: settings.maxRetries,
    };

    this.openTransportConnections(config, settings.transports);
  }

  private openTransportConnections(config: AsyncClientConfig, transports: string[]) {
    this.closeChannel();

    if (transports.includes('ws')) {
      this.openWebSocket(config);
    }

    if (transports.includes('sse')) {
      this.openSseConnection(config);
    }
  }

  private openWebSocket(config: AsyncClientConfig) {
    try {
      const wsUrl = new URL(config.socket_url);
      wsUrl.searchParams.set('channel_ref', config.channel_ref);
      wsUrl.searchParams.set('channel_secret', config.channel_secret);
      wsUrl.searchParams.set('heartbeat_interval', String(config.heartbeat_interval));

      this.ws = new WebSocket(wsUrl.toString());

      this.ws.onopen = () => {
        console.log('WebSocket connected', wsUrl.toString());
        this.connectedState = true;
      };

      this.ws.onmessage = (event) => {
        this.handleIncomingMessage(event.data);
      };

      this.ws.onerror = (error) => {
        console.warn('WebSocket error', error);
      };

      this.ws.onclose = () => {
        console.log('WebSocket closed');
        this.connectedState = this.sse?.readyState === EventSource.OPEN || false;
      };
    } catch (error) {
      console.warn('Invalid WebSocket URL', error);
    }
  }

  private openSseConnection(config: AsyncClientConfig) {
    try {
      const sseUrl = new URL(config.sse_url);
      sseUrl.searchParams.set('channel_ref', config.channel_ref);
      sseUrl.searchParams.set('channel_secret', config.channel_secret);
      sseUrl.searchParams.set('heartbeat_interval', String(config.heartbeat_interval));

      this.sse = new EventSource(sseUrl.toString());

      this.sse.onopen = () => {
        console.log('SSE connected', sseUrl.toString());
        this.connectedState = true;
      };

      this.sse.onmessage = (event) => {
        this.handleIncomingMessage(event.data);
      };

      this.sse.addEventListener('businessEvent', (event: MessageEvent) => {
        this.handleIncomingMessage(event.data);
      });

      this.sse.onerror = () => {
        console.warn('SSE connection error');
        if (this.sse && this.sse.readyState === EventSource.CLOSED) {
          this.connectedState = !!(this.ws && this.ws.readyState === WebSocket.OPEN);
        }
      };
    } catch (error) {
      console.warn('Invalid SSE URL', error);
    }
  }

  private handleIncomingMessage(rawData: any) {
    let payload: any;

    try {
      payload = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
    } catch {
      payload = rawData;
    }

    const message = this.normalizeIncomingMessage(payload);
    if (message) {
      this.getEventFromAsyncDataflow.next(message);
    }
  }

  private normalizeIncomingMessage(payload: any): Message | null {
    if (!payload) {
      return null;
    }

    const rawEvent = payload.event || 'businessEvent';
    const event = rawEvent === 'event.businessEvent' ? 'businessEvent' : rawEvent;
    if (event !== 'businessEvent') {
      return null;
    }

    const messagePayload = payload;
    const nestedResponse = messagePayload.payload;
    const body = {
      title: `rawEvent  ${messagePayload.payload.service ?? 'business'} event received`,
      detail:
        JSON.stringify(messagePayload),
      ...messagePayload,
      response: nestedResponse,
    };

    return {
      correlation_id: payload.correlation_id || '',
      message_id: payload.message_id || uuidv4(),
      event,
      payload: body,
    };
  }

  public closeChannel() {
    if (this.ws) {
      this.ws.close();
      this.ws = undefined;
    }

    if (this.sse) {
      this.sse.close();
      this.sse = undefined;
    }

    this.connectedState = false;
  }

  public forceConnect() {
    if (!this.channel_ref || !this.channel_secret) {
      return;
    }

    const settings = this.settingsProvider.load();
    const config: AsyncClientConfig = {
      socket_url: environment.servers[settings.server].socket_url_async,
      sse_url: environment.servers[settings.server].sse_url_async,
      channel_ref: this.channel_ref,
      channel_secret: this.channel_secret,
      heartbeat_interval: settings.heartbeatDelay,
      maxReconnectAttempts: settings.maxRetries,
    };

    this.openTransportConnections(config, settings.transports);
  }

  public getRef() {
    return this.channel_ref;
  }
}
