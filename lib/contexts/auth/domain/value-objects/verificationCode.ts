export class VerificationCode {
    private readonly value: string;

    constructor(value: string) {
        if (!/^\d{6}$/.test(value)) {
            throw new Error('Invalid verification code: must be 6 digits');
        }
        this.value = value;
    }

    static generate(): VerificationCode {
        const code = crypto.randomUUID().replace(/\D/g, '').slice(0, 6).padStart(6, '0');
        return new VerificationCode(code);
    }
    
    equals(userCode: VerificationCode): boolean {
        return this.value === userCode.value;
    }

    getCodeString(): string {
        return this.value;
    }
}
