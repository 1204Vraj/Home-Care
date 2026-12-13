import { Injectable, OnDestroy } from '@angular/core';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { NewBookingSignalRPayload } from '../models/admin-booking.models';
import {
  SIGNALR_HUB_URL,
  SIGNALR_JOIN_METHOD,
  SIGNALR_EVENT_NAME,
} from '../core/constants/admin-booking.constants';

@Injectable({ providedIn: 'root' })
export class BookingSignalRService implements OnDestroy {
  private hubConnection: HubConnection | null = null;

  private handlerRegistered: boolean = false;
  private isConnecting: boolean = false;
  readonly newBooking = new Subject<NewBookingSignalRPayload>();
  private recentBookingIds: Map<string, number> = new Map();
  private readonly DEDUP_WINDOW_MS: number = 500;

  private isDuplicate(payload: NewBookingSignalRPayload): boolean {
    const key: string = `${payload.bookingId}_${payload.paymentMethod}`;
    const now: number = Date.now();
    const lastSeen: number | undefined = this.recentBookingIds.get(key);

    if (lastSeen && now - lastSeen < this.DEDUP_WINDOW_MS) {
      return true;
    }

    this.recentBookingIds.set(key, now);
    return false;
  }
  startConnection(): void {
    if (this.hubConnection || this.isConnecting) return;

    this.isConnecting = true;
    this.hubConnection = new HubConnectionBuilder()
      .withUrl(SIGNALR_HUB_URL, {
        withCredentials: true,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .configureLogging(LogLevel.Warning)
      .build();

    if (!this.handlerRegistered) {
      this.hubConnection.on(SIGNALR_EVENT_NAME, (payload: NewBookingSignalRPayload) => {
        if (!this.isDuplicate(payload)) {
          this.newBooking.next(payload);
        }
      });
      this.handlerRegistered = true;
    }

    this.hubConnection.onreconnected(() => {
      this.hubConnection!.invoke(SIGNALR_JOIN_METHOD).catch((err: unknown) =>
        console.error('SignalR rejoin failed:', err),
      );
    });
    this.hubConnection
      .start()
      .then(() => {
        this.isConnecting = false;
        this.hubConnection!.invoke(SIGNALR_JOIN_METHOD);
      })
      .catch((err: unknown) => {
        this.isConnecting = false;
        this.hubConnection = null;
        console.error('SignalR connection failed:', err);
      });
  }

  stopConnection(): void {
    this.hubConnection?.stop().catch((err: unknown) => console.error('SignalR stop failed:', err));
    this.hubConnection = null;
    this.handlerRegistered = false;
    this.isConnecting = false;
    this.recentBookingIds.clear();
  }

  ngOnDestroy(): void {
    this.stopConnection();
  }
}
