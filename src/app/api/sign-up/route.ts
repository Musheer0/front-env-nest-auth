/* eslint-disable  @typescript-eslint/no-explicit-any */

import {  signUpSchema } from "@/types/response";
import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { be } from "@/lib/constants";

export const POST = async (req: NextRequest) => {
  try {
    const body = await req.json();

    const parsed = signUpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.message,
        },
        { status: 400 }
      );
    }

    const { data: res, status } = await axios.post(`${be}/sign-up/email`, parsed.data);

    if (status === 500) {
      return NextResponse.json(
        {
          success: false,
          error: "Internal server error",
        },
        { status: 500 }
      );
    }
    if("data" in res){
     return NextResponse.json(
        {
          success: true,
          ...res.data
        },
      );
    }
    else{
      throw new Error("something went wrong")
    }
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
