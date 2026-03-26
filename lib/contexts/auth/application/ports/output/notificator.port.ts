

export interface sendNotificationCommand {
    phoneNumber: string;
}

export interface NotificatorPort {
    sendNotification(command: sendNotificationCommand): Promise<void>;
}