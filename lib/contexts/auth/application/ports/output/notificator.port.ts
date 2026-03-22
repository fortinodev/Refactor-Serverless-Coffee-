

export interface sendNotificationCommand {
    phoneNumber: string;
    code: string;
}

export interface NotificatorPort {
    sendNotification(command: sendNotificationCommand): Promise<void>;
}