import { Construct } from "constructs";
import * as sns from "aws-cdk-lib/aws-sns";

export class ChallengeTopic extends Construct {
    public readonly topic: sns.Topic;

    constructor(scope: Construct, id: string) {
        super(scope, id);

        this.topic = new sns.Topic(this, "ChallengeTopic", {
            displayName: "Challenge Topic",
        });
    }
}