import { IdGeneratorPort } from "../../../application/ports/output/id-generator.port";


export class CryptoIdGenerator implements IdGeneratorPort {
    generateId(): string {
        return crypto.randomUUID();
    }
}