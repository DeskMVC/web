Connect Electron to Amazon DynamoDB with the AWS SDK for JavaScript v3. Keep the document client in a DeskMVC main-process model and pass only the records your React view needs through a controller.

This integration uses the AWS SDK directly. The earlier `@deskmvc/db-dynamodb` package is absent from the current DeskMVC Core plugin catalog.

## Install and configure the SDK

```bash
npm install @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb
```

For local development, set `AWS_REGION` to the region containing your table and `AWS_PROFILE` to a profile your app can use. If the profile uses IAM Identity Center, sign in with `aws sso login --profile <profile>` before launching the app from the same shell. The SDK can resolve credentials through its [Node.js credential providers](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html).

The example assumes a `Notes` table with a string partition key named `accountId` and a string sort key named `noteId`. To run the read, configure a profile with permission to query that table and supply an account ID that has test records.

## Query a partition in a main-process model

```typescript
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export async function listNotes(accountId: string) {
  const page = await db.send(new QueryCommand({
    TableName: "Notes",
    KeyConditionExpression: "accountId = :account",
    ExpressionAttributeValues: { ":account": accountId },
    Limit: 20,
  }));

  return (page.Items ?? []).map(note => ({
    id: String(note.noteId),
    text: typeof note.text === "string" ? note.text : "",
  }));
}
```

With a sort key that is an ordinary ID, the query follows sort-key order. To show the newest records first, design the sort key to sort by time and use `ScanIndexForward: false`. The example reads one page. Use `LastEvaluatedKey` as `ExclusiveStartKey` when you implement pagination.

Use this pattern for a trusted internal tool that already authenticates to AWS with scoped credentials. Derive the allowed account ID from the authenticated context, or enforce access with IAM or a backend. A renderer-supplied account ID alone is not authorization. For an app distributed to end users, put access behind an authenticated backend or use an appropriately scoped temporary-credential design.

## Related guides

- [Use cloud services with Electron](/docs/cloud-services)
- [Manage credentials in Electron](/docs/electron-credentials)
- [Query and paginate with the AWS SDK](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/javascript_dynamodb_code_examples.html)
