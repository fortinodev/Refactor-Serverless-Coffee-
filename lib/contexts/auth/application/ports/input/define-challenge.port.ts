import { AuthenticationChallenge } from "../../../domain/authenticationChallenge.aggregate";

export interface DefineChallengeCommand {
    phoneNumber: string;
}

export interface DefineChallengePort {
    execute(command: DefineChallengeCommand): Promise<AuthenticationChallenge>;
}