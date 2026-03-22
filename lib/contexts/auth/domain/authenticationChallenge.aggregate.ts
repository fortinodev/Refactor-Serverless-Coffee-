import { PhoneNumber } from "./value-objects/phoneNumber";
import { VerificationCode } from "./value-objects/verificationCode";
import { AuthenticationChallengePersistence, AuthenticationChallengeStatus } from "./types/aggregate.types";

/*
 * This aggregate encapsulates the logic for managing authentication challenges, including:
 * - Creation of new challenges
 * - Verification of user-provided codes
 * - Tracking of attempts and expiration
 * - Conversion to/from persistence format
 *
 * It ensures that all operations related to authentication challenges are handled in a consistent manner,
 * enforcing business rules such as maximum attempts and expiration handling.
 */
export class AuthenticationChallenge {
    private constructor(
        private readonly id: string,
        private readonly phoneNumber: PhoneNumber,
        private code: VerificationCode,
        private attempts: number,
        private expiresAt: Date,
        private status: AuthenticationChallengeStatus
    ) {}

    static create(
        id: string,
        phoneNumber: PhoneNumber,
        code: VerificationCode,
    ): AuthenticationChallenge {

        const authenticationChallenge = new AuthenticationChallenge(
            id, 
            phoneNumber,
            code, 
            0, 
            new Date(Date.now() + 5 * 60 * 1000), 
            'pending'
        )

        return authenticationChallenge;
    }

    static fromPersistence(plainData: AuthenticationChallengePersistence) : AuthenticationChallenge {

        const expiresAt =
            plainData.expiresAt instanceof Date
                ? plainData.expiresAt
                : new Date(plainData.expiresAt);

        if (Number.isNaN(expiresAt.getTime())) {
            throw new Error('Invalid expiresAt value in persistence payload');
        }

        return new AuthenticationChallenge(
            plainData.id,
            new PhoneNumber(plainData.phoneNumber),
            new VerificationCode(plainData.code), 
            plainData.attempts, 
            expiresAt,
            plainData.status
        )
    }

    toPersistence(): Omit<AuthenticationChallengePersistence, 'expiresAt'> & { expiresAt: Date } {
        return {
            id: this.id,
            phoneNumber: this.phoneNumber.getValueString(),
            code: this.code.getCodeString(),
            attempts: this.attempts, 
            expiresAt: this.expiresAt,
            status: this.status
        }
    }

    
    verifyCode(userCode: VerificationCode): boolean {
        this.ensureIsVerifiable();

        if (this.code.equals(userCode)) {
            this.status = 'verified';
            return true;
        } 

        this.registerFailedAttempt();
        return false; 
    }

    private registerFailedAttempt() {
        this.attempts += 1; 
        if (this.attempts >= 3) {
            this.status = 'expired'
        }
    }

    private ensureIsVerifiable() {
        if (this.status !== 'pending') throw new Error('Challenge no longer active');  
        if (this.expiresAt < new Date()) {
            this.status = 'expired';
            throw new Error('Challenge expired');
        }
    }

}