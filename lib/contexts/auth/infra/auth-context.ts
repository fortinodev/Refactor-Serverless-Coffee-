import { Construct } from "constructs";
import { ChallengeTable } from "./challenge-table";

export class AuthContext extends Construct {
    public readonly challengeTable: ChallengeTable;

    constructor(scope: Construct, id: string) {
        super(scope, id);

        this.challengeTable = new ChallengeTable(this, "ChallengeTable");
    }
}