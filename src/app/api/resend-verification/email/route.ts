/* eslint-disable  @typescript-eslint/no-explicit-any */
import { ResendEmailSchema } from "@/types/response";
import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { be } from "@/lib/constants";

export const POST = async (req: NextRequest) => {
  try {
    const body = await req.json();

    // validate request body
    const parsed = ResendEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.message,
        },
        { status: 400 }
      );
    }

    // call backend
    const { data: res, status } = await axios.post(
      `${be}/resend/verify/email`,
      parsed.data
    );

    // handle backend error
    if (status === 500) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error",
        },
        { status: 500 }
      );
    }

    // expected backend shape:
    // {
    //   "token": "uuid",
    //   "user_id": "uuid",
    //   "email_verified": false
    // }
    if (res?.token && res?.user_id) {
      return NextResponse.json(
        {
          success: true,
          token: res.token,
          user_id: res.user_id,
          email_verified: res.email_verified ?? false,
        },
        { status: 200 }
      );
    }

    // fallback if backend didn’t return expected shape
    return NextResponse.json(
      {
        success: false,
        error: "Unexpected backend response",
      },
      { status: 400 }
    );
  } catch (err: any) {
    console.error("Resend verification error:", err?.message || err);

    // backend returned error (400, 401, etc.)
    if (err.response) {
      return NextResponse.json(
        {
          success: false,
          error: err.response.data?.message || "Request failed",
        },
        { status: err.response.status || 400 }
      );
    }

    // network / unknown error
    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong",
      },
      { status: 500 }
    );
  }
};
