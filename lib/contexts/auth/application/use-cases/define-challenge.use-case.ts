
import { AuthenticationChallenge } from "../../domain/authenticationChallenge.aggregate";
import { PhoneNumber } from "../../domain/value-objects/phoneNumber";
import { DefineChallengeCommand, DefineChallengePort } from "../ports/input/define-challenge.port";
import { ChallengeRepositoryPort } from "../ports/output/challenge-repository.port";
import { NotificatorPort } from "../ports/output/notificator.port";
import { IdGeneratorPort } from "../ports/output/id-generator.port";

export class DefineChallengeUseCase implements DefineChallengePort {
    constructor(
        private readonly challengeRepository: ChallengeRepositoryPort,
        private readonly notificator: NotificatorPort,
        private readonly idGenerator: IdGeneratorPort
    ) {}

    async execute(command: DefineChallengeCommand): Promise<AuthenticationChallenge> {
        const { phoneNumber } = command;

        const id = await this.idGenerator.generateId();

        const challenge = AuthenticationChallenge.create(
            id,
            new PhoneNumber(phoneNumber)
        )

        await this.challengeRepository.save(challenge);

        await this.notificator.sendNotification({
            phoneNumber: challenge.toPrimitives().phoneNumber,
            code: challenge.toPrimitives().code
        });

        return challenge;
    }

}