import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export type NotificationType = 'toast' | 'alert' | 'confirm';

export interface NotificationData {
  type: NotificationType;
  message: string;
  confirmCallback?: () => void;
  cancelCallback?: () => void;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private notificationSubject = new Subject<NotificationData | null>();

  get notifications$(): Observable<NotificationData | null> {
    return this.notificationSubject.asObservable();
  }

  showToast(message: string) {
    this.notificationSubject.next({ type: 'toast', message });
    setTimeout(() => this.clear(), 3000); 
  }

  showAlert(message: string) {
    this.notificationSubject.next({ type: 'alert', message });
  }

  showConfirm(message: string, confirm: () => void, cancel?: () => void) {
    this.notificationSubject.next({
      type: 'confirm',
      message,
      confirmCallback: confirm,
      cancelCallback: cancel,
    });
  }

  clear() {
    this.notificationSubject.next(null);
  }
}
