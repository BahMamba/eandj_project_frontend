import { Component, OnInit } from '@angular/core';
import { NotificationData, NotificationService } from '../../../services/modals/notification.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notification',
  imports: [CommonModule],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.css'
})
export class NotificationComponent implements OnInit {
  data: NotificationData | null = null;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationService.notifications$.subscribe(
      (notif) => (this.data = notif)
    );
  }

  confirm() {
    this.data?.confirmCallback?.();
    this.close();
  }

  cancel() {
    this.data?.cancelCallback?.();
    this.close();
  }

  close() {
    this.notificationService.clear();
  }
}
