import { Construct } from "constructs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import * as dynamo from "aws-cdk-lib/aws-dynamodb";
import * as logs from "aws-cdk-lib/aws-logs";
import path from "path";
import { Duration } from "aws-cdk-lib";
import * as iam from "aws-cdk-lib/aws-iam";


export class ChallengeLambdas extends Construct {
    public readonly defineChallengeLambda: lambda.Function;
    public readonly verifyChallengeLambda: lambda.Function;

    constructor(
        scope: Construct, 
        id: string,
        table: dynamo.Table
    ) {
        super(scope, id);

        const defineChallengeLogGroup = new logs.LogGroup(this, "DefineChallengeLogGroup", {
            retention: logs.RetentionDays.FIVE_DAYS,
        });

        const verifyChallengeLogGroup = new logs.LogGroup(this, "VerifyChallengeLogGroup", {
            retention: logs.RetentionDays.FIVE_DAYS,
        });

        this.defineChallengeLambda = new nodejs.NodejsFunction(this, "DefineChallengeLambda", {
        runtime: lambda.Runtime.NODEJS_22_X,
        architecture: lambda.Architecture.ARM_64,
        memorySize: 256,
        handler: "handler",
        entry: path.join(__dirname, "./adapters/primary/define-challenge.handler.ts"),
        timeout: Duration.seconds(10),
        tracing: lambda.Tracing.ACTIVE,
        logGroup: defineChallengeLogGroup,
        environment: {
            TABLE_NAME: table.tableName
        },
        bundling: {
            sourceMap: true,
            externalModules: ["@aws-sdk/*", "@smithy/*"],
        },
        });

        table.grantWriteData(this.defineChallengeLambda);
        this.defineChallengeLambda.addToRolePolicy(new iam.PolicyStatement({
            actions: ["sns:Publish"],
            resources: ["*"],
        }));

        this.verifyChallengeLambda = new nodejs.NodejsFunction(this, "VerifyChallengeLambda", {
            runtime: lambda.Runtime.NODEJS_22_X,
            architecture: lambda.Architecture.ARM_64,
            memorySize: 256,
            handler: "handler",
            entry: path.join(__dirname, "./adapters/primary/verify-challenge.handler.ts"),
            timeout: Duration.seconds(10),
            tracing: lambda.Tracing.ACTIVE,
            logGroup: verifyChallengeLogGroup,
            environment: {
                TABLE_NAME: table.tableName,
            },
            bundling: {
                sourceMap: true,
                externalModules: ["@aws-sdk/*", "@smithy/*"],
            },
        });

        table.grantReadWriteData(this.verifyChallengeLambda);
    }
}