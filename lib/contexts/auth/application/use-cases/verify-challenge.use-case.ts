import { ChallengeRepositoryPort } from "../ports/output/challenge-repository.port";
import { VerifyChallengeCommand, VerifyChallengePort } from "../ports/input/verify-challenge.port";
import { VerificationCode } from "../../domain/value-objects/verificationCode";

export class VerifyChallengeUseCase implements VerifyChallengePort {
    constructor(
        private readonly challengeRepository: ChallengeRepositoryPort
    ) {}

    async execute(command: VerifyChallengeCommand): Promise<boolean> {
        const { id, code } = command;

        const challenge = await this.challengeRepository.findById(id);

        if (!challenge) {
            return false;
        }

        const verificationResult = challenge.verifyCode(new VerificationCode(code));
        await this.challengeRepository.save(challenge);

        return verificationResult;
    }

}