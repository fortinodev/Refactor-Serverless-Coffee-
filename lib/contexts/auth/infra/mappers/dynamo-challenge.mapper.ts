import { AuthenticationChallenge } from "../../domain/authenticationChallenge.aggregate";
import { AuthenticationChallengeFromPrimitives, AuthenticationChallengeToPrimitives } from "../../domain/types/aggregate.types";


export class DynamoChallengeMapper {
    static toDomain(persistence: AuthenticationChallengeFromPrimitives): AuthenticationChallenge {
        return AuthenticationChallenge.fromPrimitives(persistence);
    }

    static toPersistence(domain: AuthenticationChallenge): AuthenticationChallengeToPrimitives {
        return domain.toPrimitives();
    }
}