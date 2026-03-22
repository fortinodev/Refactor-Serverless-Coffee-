export class VerificationCode {
    private readonly value: string;

    constructor(value: string) {
        if (!/^\d{6}$/.test(value)) {
            throw new Error('Invalid verification code: must be 6 digits');
        }
        this.value = value;
    }

    static generate(): VerificationCode {
        const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
        return new VerificationCode(randomCode);
    }
    
    equals(userCode: VerificationCode): boolean {
        return this.value === userCode.value;
    }

    getCodeString(): string {
        return this.value;
    }
}
