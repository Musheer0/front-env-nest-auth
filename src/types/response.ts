import z from "zod"

export interface Response {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

export interface SignInResponse {
  success: boolean;
  mfa_enabled?: boolean;
  mfa_token?: string;
  token?: string;
}

// Union type
export type SignInApiResponse = SignInResponse | Response;

export type signInPayload = {
  "email": string,
  "password":string,
  "code"?: string,
  "token"?:string
}
export const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
  code: z.string().optional(),
  token: z.string().optional(),
})
export const signUpSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long").optional(),
  name:z.string().min(3).optional(),
  userId:z.string().optional(),
  tokenId:z.string().optional(),
  code:z.string().optional()
})
export const ResendEmailSchema = z.object({
  email: z.string().email("Invalid email address"),
  name:z.string().min(3).optional(),
  userId:z.string().optional(),
  tokenId:z.string().optional(),
  code:z.string().optional()
})
