import { AuthenticationChallenge } from "../../../domain/authenticationChallenge.aggregate";

export interface DefineChallengeCommand {
    id: string;
    phoneNumber: string;
}

export interface DefineChallengePort {
    execute(command: DefineChallengeCommand): Promise<AuthenticationChallenge>;
}