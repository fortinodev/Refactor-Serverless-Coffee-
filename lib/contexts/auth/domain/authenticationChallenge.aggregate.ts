import { PhoneNumber } from "./value-objects/phoneNumber";
import { VerificationCode } from "./value-objects/verificationCode";

export class AuthenticationChallenge {
    private constructor(
        private readonly id: string,
        private readonly phoneNumber: PhoneNumber,
        private code: VerificationCode,
        private attempts: number,
        private expiresAt: Date,
        private status: 'pending' | 'verified' | 'expired'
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

    static fromPersistence(plainData: {
        id: string,
        phoneNumber: PhoneNumber, 
        code: VerificationCode,
        attempts: number, 
        expiresAt: Date, 
        status: 'pending' | 'verified' | 'expired'
    }) : AuthenticationChallenge {

        return new AuthenticationChallenge(
            plainData.id,
            plainData.phoneNumber,
            plainData.code, 
            plainData.attempts, 
            plainData.expiresAt, 
            plainData.status
        )
    }

    toPersistence() {
        return {
            id: this.id,
            phoneNumber: this.phoneNumber.getValueString(),
            code: this.code.getCodeString(),
            attempts: this.attempts, 
            expiresAt: this.expiresAt,
            challengeStatus: this.status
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