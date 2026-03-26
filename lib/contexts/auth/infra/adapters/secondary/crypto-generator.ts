import { IdGeneratorPort } from "../../../application/ports/output/id-generator.port";


export class CryptoIdGenerator implements IdGeneratorPort {
    async generateId(): Promise<string> {
        return crypto.randomUUID();
    }
}