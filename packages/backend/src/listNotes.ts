import { DynamoDBClient, ScanCommand } from "@aws-sdk/client-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { success, failure } from "./libs/response";
import { endpoint } from "./libs/endpoint";

import { APIGatewayEvent } from "aws-lambda";

export const handler = async (event?: APIGatewayEvent) => {
  const params = {
    TableName: process.env.NOTES_TABLE_NAME || "",
  };

  try {
    const client = new DynamoDBClient(endpoint ? { endpoint } : {});
    const result = await client.send(new ScanCommand(params));
    let items = (result.Items || []).map((Item) => unmarshall(Item));

    const userId =
      event?.requestContext?.authorizer?.claims?.sub ||
      (event?.headers && (event.headers["x-user-id"] || event.headers["X-User-Id"])) ||
      event?.queryStringParameters?.userId;

    if (userId) {
      items = items.filter((item) => item.userId === userId);
    }

    const requestedType = event?.queryStringParameters?.type;
    if (requestedType) {
      if (requestedType === "note") {
        items = items.filter((item) => !item.type || item.type === "note");
      } else {
        items = items.filter((item) => item.type === requestedType);
      }
    }

    return success(items);
  } catch (e) {
    console.error("Error listing items:", e);
    return failure({ status: false, error: (e as any)?.message || "Failed to list items" });
  }
};
