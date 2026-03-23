import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { NotificatorPort } from '../../../application/ports/output/notificator.port';


export class SNSNotificator implements NotificatorPort {
    private readonly snsClient: SNSClient;

    constructor(snsClient: SNSClient) {
        this.snsClient = snsClient;
    }

    async sendNotification(notification: { phoneNumber: string; code: string }): Promise<void> {
        const message = `Your verification code is: ${notification.code}`;

        await this.snsClient.send(
            new PublishCommand({
                Message: message,
                PhoneNumber: notification.phoneNumber,
            })
        );
    }
}