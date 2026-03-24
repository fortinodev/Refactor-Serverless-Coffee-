export type AuthenticationChallengeStatus = 'pending' | 'verified' | 'expired';

export type AuthenticationChallengeFromPrimitives = {
    id: string;
    phoneNumber: string;
    code: string;
    attempts: number;
    expiresAt: string;
    status: AuthenticationChallengeStatus;
};

export type AuthenticationChallengeToPrimitives = {
    id: string;
    phoneNumber: string;
    code: string;
    attempts: number;
    expiresAt: string;
    status: AuthenticationChallengeStatus;
};