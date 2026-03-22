import { AuthenticationChallenge } from "../../../domain/authenticationChallenge.aggregate";

export interface ChallengeRepositoryPort {
    save(challenge: AuthenticationChallenge): Promise<void>;
    findById(id: string): Promise<AuthenticationChallenge | null>;
}