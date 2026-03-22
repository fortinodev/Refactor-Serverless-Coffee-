

export interface VerifyChallengeCommand {
    id: string;
    code: string;
}

export interface VerifyChallengePort {
    execute(command: VerifyChallengeCommand): Promise<boolean>;
}