import { Construct } from "constructs";
import { ChallengeTable } from "./challenge-table";
import { ChallengeTopic } from "./challenge-topic";

export class AuthContext extends Construct {
    public readonly challengeTable: ChallengeTable;
    public readonly challengeTopic: ChallengeTopic;

    constructor(scope: Construct, id: string) {
        super(scope, id);

        this.challengeTable = new ChallengeTable(this, "ChallengeTable");
        this.challengeTopic = new ChallengeTopic(this, "ChallengeTopic");
    }
}