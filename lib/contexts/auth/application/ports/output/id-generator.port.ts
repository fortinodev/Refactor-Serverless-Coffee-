
export interface IdGeneratorPort {
    generateId(): Promise<string>;
}