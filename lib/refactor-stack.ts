import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import { AuthContext } from './contexts/auth/infra/auth-context';


export class RefactorStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const authContext = new AuthContext(this, 'AuthContext');
  }
}
