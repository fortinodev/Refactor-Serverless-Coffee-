import { Construct } from "constructs";
import * as iot from "aws-cdk-lib/aws-iot";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import * as path from 'path';
import * as cdk from "aws-cdk-lib";
import * as iam from "aws-cdk-lib/aws-iam";

export class IoTStream extends Construct {
    public readonly iotEndpoint: lambda.Function;

    constructor(scope: Construct, id: string) {
        super(scope, id);

        new iot.CfnThing(this, 'IoTStream', {
            thingName: 'serverless-iot-stream',
            attributePayload: {
                attributes: {}
            }
        });

        this.iotEndpoint = new nodejs.NodejsFunction(this, 'IoTStreamEndpoint', {
            runtime: lambda.Runtime.NODEJS_20_X,
            handler: 'handler',
            entry: path.join(__dirname, './getEndpoint.handler.ts'),
            memorySize: 128,
            timeout: cdk.Duration.seconds(10),

        });

        this.iotEndpoint.addToRolePolicy(
            new iam.PolicyStatement({
                actions: ['iot:DescribeEndpoint'],
                resources: ['*'],
            })
        ) 
    }
}