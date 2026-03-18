
export class PhoneNumber {
    private readonly value: string;

    constructor(phone: string) {
        if (!this.isValid(phone)) {
            throw new Error('Invalid phone number format')
        }
        this.value = phone
    }


    private isValid(phone: string): boolean {
        const re = /^\+[1-9]\d{1,14}$/;
        return re.test(phone);
    }
    
    getValueString(): string {
        return this.value
    }
}

