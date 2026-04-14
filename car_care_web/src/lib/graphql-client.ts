const GRAPHQL_URL =
  process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://localhost:8002/api/";
const OAUTH2_URL =
  process.env.NEXT_PUBLIC_OAUTH2_URL ||
  "http://localhost:8002/oauth2/access_token";
const UPLOAD_URL =
  process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:8002/api/upload";
const OAUTH2_CLIENT_ID =
  process.env.NEXT_PUBLIC_OAUTH2_CLIENT_ID || "";
const OAUTH2_CLIENT_SECRET =
  process.env.NEXT_PUBLIC_OAUTH2_CLIENT_SECRET || "";

export class GraphQLError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = "GraphQLError";
    this.statusCode = statusCode;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

export function setToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("accessToken", token);
  }
}

export function setRefreshToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("refreshToken", token);
  }
}

export function clearTokens() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  }
}

export async function graphqlRequest<T = Record<string, unknown>>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    if (response.status === 401) {
      clearTokens();
    }
    throw new GraphQLError(
      `Request failed with status ${response.status}`,
      response.status,
    );
  }

  const json = await response.json();

  if (json.errors && json.errors.length > 0) {
    const msg = json.errors[0].message || "GraphQL request failed";
    throw new GraphQLError(msg, 400);
  }

  return json.data as T;
}

export async function oauth2Login(
  email: string,
  password: string,
): Promise<{
  access_token: string;
  refresh_token: string;
  token_type: string;
}> {
  const body = new URLSearchParams({
    grant_type: "password",
    username: email,
    password,
    client_id: OAUTH2_CLIENT_ID,
    client_secret: OAUTH2_CLIENT_SECRET,
  });

  const response = await fetch(OAUTH2_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    let errorMsg = "Jina la mtumiaji au neno la siri si sahihi";
    try {
      const err = await response.json();
      errorMsg = err.error_description || err.error || errorMsg;
    } catch {
      // ignore
    }
    throw new GraphQLError(errorMsg, response.status);
  }

  return response.json();
}

export async function uploadFile(
  folder: string,
  file: File,
): Promise<{ path: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${UPLOAD_URL}/${folder}/`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!response.ok) {
    throw new GraphQLError(
      `Upload failed with status ${response.status}`,
      response.status,
    );
  }

  return response.json();
}
