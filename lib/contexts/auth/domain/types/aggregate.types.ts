export type AuthenticationChallengeStatus = 'pending' | 'verified' | 'expired';

export type AuthenticationChallengePersistence = {
    id: string;
    phoneNumber: string;
    code: string;
    attempts: number;
    expiresAt: string | Date;
    status: AuthenticationChallengeStatus;
};