import {
  CognitoIdentityProviderClient,
  SignUpCommand,
  ConfirmSignUpCommand,
  InitiateAuthCommand,
  AuthFlowType,
} from "@aws-sdk/client-cognito-identity-provider";
import { USER_POOL_CLIENT_ID, REGION } from "../config";

const idpClient = new CognitoIdentityProviderClient({
  region: REGION || "us-east-1",
});

const AUTH_STORAGE_KEY = "workspace_auth_session_v1";

export interface AuthSession {
  idToken: string;
  accessToken: string;
  refreshToken?: string;
  email: string;
  name: string;
  userId: string;
}

export const getStoredAuthSession = (): AuthSession | null => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn("Could not parse auth session:", err);
  }
  return null;
};

export const setStoredAuthSession = (session: AuthSession | null) => {
  if (session) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    // Also save profile for workspaceApi
    localStorage.setItem(
      "workspace_user_profile",
      JSON.stringify({
        name: session.name || session.email.split("@")[0],
        email: session.email,
        userId: session.userId,
        role: "Workspace Owner",
      })
    );
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
};

// Sign Up
export const authSignUp = async (email: string, password: string, name: string) => {
  const cleanEmail = email.trim().toLowerCase();
  // Cognito forbids '@' in Username when email alias is enabled
  const username = cleanEmail.replace(/[^a-zA-Z0-9]/g, "_");

  const command = new SignUpCommand({
    ClientId: USER_POOL_CLIENT_ID,
    Username: username,
    Password: password,
    UserAttributes: [
      { Name: "email", Value: cleanEmail },
      { Name: "name", Value: name.trim() },
    ],
  });
  return await idpClient.send(command);
};

// Confirm Sign Up Code
export const authConfirmSignUp = async (emailOrUsername: string, code: string) => {
  const clean = emailOrUsername.trim().toLowerCase();
  const username = clean.includes("@") ? clean.replace(/[^a-zA-Z0-9]/g, "_") : clean;

  const command = new ConfirmSignUpCommand({
    ClientId: USER_POOL_CLIENT_ID,
    Username: username,
    ConfirmationCode: code.trim(),
  });
  return await idpClient.send(command);
};

// Sign In
export const authSignIn = async (email: string, password: string): Promise<AuthSession> => {
  const command = new InitiateAuthCommand({
    AuthFlow: AuthFlowType.USER_PASSWORD_AUTH,
    ClientId: USER_POOL_CLIENT_ID,
    AuthParameters: {
      USERNAME: email,
      PASSWORD: password,
    },
  });

  const response = await idpClient.send(command);
  const result = response.AuthenticationResult;

  if (!result || !result.IdToken || !result.AccessToken) {
    throw new Error("Invalid sign-in response from Cognito");
  }

  // Parse JWT token to extract claims (sub, email, name)
  const tokenPayload = JSON.parse(atob(result.IdToken.split(".")[1]));
  const userId = tokenPayload.sub;
  const name = tokenPayload.name || email.split("@")[0];

  const session: AuthSession = {
    idToken: result.IdToken,
    accessToken: result.AccessToken,
    refreshToken: result.RefreshToken,
    email,
    name,
    userId,
  };

  setStoredAuthSession(session);
  return session;
};

// Sign Out
export const authSignOut = () => {
  setStoredAuthSession(null);
  window.location.reload();
};
