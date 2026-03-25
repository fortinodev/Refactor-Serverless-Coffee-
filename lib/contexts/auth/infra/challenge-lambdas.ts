import { Construct } from "constructs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import * as dynamo from "aws-cdk-lib/aws-dynamodb";
import path from "path";
import { Duration } from "aws-cdk-lib";


export class ChallengeLambdas extends Construct {
    public readonly defineChallengeLambda: lambda.Function;
    public readonly verifyChallengeLambda: lambda.Function;

    constructor(
        scope: Construct, 
        id: string,
        table: dynamo.Table
    ) {
        super(scope, id);

        this.defineChallengeLambda = new nodejs.NodejsFunction(this, "DefineChallengeLambda", {
        functionName: "DefineChallengeLambda-" + id,
        runtime: lambda.Runtime.NODEJS_22_X,
        handler: "handler",
        entry: path.join(__dirname, "./adapters/primary/define-challenge.handler.ts"),
        timeout: Duration.seconds(10),
        environment: {
            TABLE_NAME: table.tableName
        },
        bundling: {
            sourceMap: true,
            externalModules: ["aws-sdk"],
        },
        });

        table.grantWriteData(this.defineChallengeLambda);

        this.verifyChallengeLambda = new nodejs.NodejsFunction(this, "VerifyChallengeLambda", {
            functionName: "VerifyChallengeLambda-" + id,
            runtime: lambda.Runtime.NODEJS_22_X,
            handler: "handler",
            entry: path.join(__dirname, "./adapters/primary/verify-challenge.handler.ts"),
            timeout: Duration.seconds(10),
            environment: {
                TABLE_NAME: table.tableName,
            },
            bundling: {
                sourceMap: true,
                externalModules: ["aws-sdk"],
            },
        });

        table.grantReadWriteData(this.verifyChallengeLambda);
    }
}