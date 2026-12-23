import crypto from "crypto";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall } from "@aws-sdk/util-dynamodb";
import { success, failure } from "./libs/response";

// eslint-disable-next-line no-unused-vars
import { APIGatewayEvent } from "aws-lambda";
import { endpoint } from "./libs/endpoint";

export const handler = async (event: APIGatewayEvent) => {
  const data = JSON.parse(event.body || "{}");
  const noteId = data.noteId || crypto.randomBytes(16).toString("hex");
  const now = Date.now().toString();

  const userId =
    event.requestContext?.authorizer?.claims?.sub ||
    (event.headers && (event.headers["x-user-id"] || event.headers["X-User-Id"])) ||
    data.userId ||
    "default-user";

  const itemPayload: Record<string, any> = {
    noteId,
    userId,
    title: data.title !== undefined ? data.title : "Untitled Note",
    content: data.content !== undefined ? data.content : "",
    createdAt: data.createdAt || now,
    updatedAt: now,
    type: data.type || "note",
    ...(data.attachment && { attachment: data.attachment }),
    ...(data.tags && { tags: data.tags }),
    ...(data.priority && { priority: data.priority }),
    ...(data.status && { status: data.status }),
    ...(data.dueDate && { dueDate: data.dueDate }),
    ...(data.projectId && { projectId: data.projectId }),
    ...(data.color && { color: data.color }),
    ...(data.icon && { icon: data.icon }),
    ...(data.progress !== undefined && { progress: data.progress }),
    ...(data.isPinned !== undefined && { isPinned: data.isPinned }),
    ...(data.startTime && { startTime: data.startTime }),
    ...(data.endTime && { endTime: data.endTime }),
    ...(data.date && { date: data.date }),
  };

  const params = {
    TableName: process.env.NOTES_TABLE_NAME || "",
    Item: marshall(itemPayload),
  };

  try {
    const client = new DynamoDBClient(endpoint ? { endpoint } : {});
    await client.send(new PutItemCommand(params));
    return success(itemPayload);
  } catch (e) {
    console.error("Error creating item:", e);
    return failure({ status: false, error: (e as any)?.message || "Failed to create item" });
  }
};
