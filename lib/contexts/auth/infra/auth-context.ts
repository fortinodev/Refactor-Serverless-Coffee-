import { Construct } from "constructs";
import { ChallengeTable } from "./challenge-table";
import { ChallengeLambdas } from "./challenge-lambdas";
import { ChallengeEndpoint } from "./challenge-endpoind";
import { ApiGateway } from "../../../shared/api-gateway";

export class AuthContext extends Construct {
    public readonly challengeTable: ChallengeTable;
    public readonly challengeLambdas: ChallengeLambdas;
    public readonly challengeEndpoint: ChallengeEndpoint;
    public readonly apiGateway: ApiGateway;

    constructor(scope: Construct, id: string) {
        super(scope, id);

        this.challengeTable = new ChallengeTable(this, "ChallengeTable");
        this.challengeLambdas = new ChallengeLambdas(this, "ChallengeLambdas", this.challengeTable.table);
        this.apiGateway = new ApiGateway(this, "ApiGateway");
        this.challengeEndpoint = new ChallengeEndpoint(this, "ChallengeEndpoint", this.apiGateway, this.challengeLambdas);
    }
}