/* eslint-disable  @typescript-eslint/no-explicit-any */

import { signInSchema } from "@/types/response";
import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { be } from "@/lib/constants";

export const POST = async (req: NextRequest) => {
  try {
    const body = await req.json();

    const parsed = signInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.message,
        },
        { status: 400 }
      );
    }

    const { data: res, status } = await axios.post(`${be}/sign-in/email`, parsed.data);

    if (status === 500) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error",
        },
        { status: 500 }
      );
    }

    // ✅ check the backend response, not input body
    if ("token" in res) {
      const response = NextResponse.json({ success: true });
      response.cookies.set("session", res.token, {
        expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14), // 14 days
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: "/",
        sameSite: "strict",
        secure: true,
        priority: "high",
      });
      return response;
    }

    if ("mfa_enabled" in res) {
      return NextResponse.json({
        success: true,
        mfa_enabled: true,
        token: res.mfa_token,
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: "Unexpected response from backend",
      },
      { status: 500 }
    );
  }  catch (err: any) {
  console.error("Sign-in error:", err?.message || err);

  // if backend responded with an error (like 400, 401, etc.)
  if (err.response) {
    return NextResponse.json(
      {
        success: false,
        error: err.response.data?.message || "Request failed",
      },
      { status: err.response.status || 400 }
    );
  }

  // network errors / axios config issues
  return NextResponse.json(
    {
      success: false,
      error: "Something went wrong",
    },
    { status: 500 }
  );
}
};
