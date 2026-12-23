import { DynamoDBClient, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";
import { success, failure } from "./libs/response";

// eslint-disable-next-line no-unused-vars
import { APIGatewayEvent } from "aws-lambda";
import { endpoint } from "./libs/endpoint";

export const handler = async (event: APIGatewayEvent) => {
  const data = JSON.parse(event.body || "{}");
  const noteId = event.pathParameters?.id;

  if (!noteId) {
    return failure({ status: false, error: "Missing id in path parameters" });
  }

  const updateExpressions: string[] = [];
  const expressionAttributeNames: Record<string, string> = {};
  const expressionAttributeValues: Record<string, any> = {};

  const updatableFields = [
    "title",
    "content",
    "attachment",
    "tags",
    "type",
    "priority",
    "status",
    "dueDate",
    "projectId",
    "color",
    "icon",
    "progress",
    "isPinned",
    "startTime",
    "endTime",
    "date",
  ];

  for (const field of updatableFields) {
    if (data[field] !== undefined) {
      updateExpressions.push(`#${field} = :${field}`);
      expressionAttributeNames[`#${field}`] = field;
      expressionAttributeValues[`:${field}`] = data[field];
    }
  }

  // Always update updatedAt
  updateExpressions.push("#updatedAt = :updatedAt");
  expressionAttributeNames["#updatedAt"] = "updatedAt";
  expressionAttributeValues[":updatedAt"] = Date.now().toString();

  const params = {
    TableName: process.env.NOTES_TABLE_NAME || "",
    Key: marshall({ noteId }),
    UpdateExpression: `SET ${updateExpressions.join(", ")}`,
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: marshall(expressionAttributeValues),
    ReturnValues: "ALL_NEW",
  };

  try {
    const client = new DynamoDBClient(endpoint ? { endpoint } : {});
    const result = await client.send(new UpdateItemCommand(params));
    return success({ status: true, attributes: result.Attributes });
  } catch (e) {
    console.error("Error updating item:", e);
    return failure({ status: false, error: (e as any)?.message || "Failed to update item" });
  }
};
