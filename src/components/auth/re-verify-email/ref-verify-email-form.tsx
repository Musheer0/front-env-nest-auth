/* eslint-disable  @typescript-eslint/no-explicit-any */

"use client"
import React from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"

import FormCard from "../shared/form-card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ResendEmailSchema } from "@/types/response"
import axios from "axios"
import { useRouter } from "next/navigation"

type FormValues = z.infer<typeof ResendEmailSchema>

const ReVerifyEmailForm = () => {
  const [loading, setLoading] = React.useState(false)
  const [verifyStep, setVerifyStep] = React.useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(ResendEmailSchema),
    defaultValues: {
      email: "",
      code: "",
      userId: "",
      tokenId: "",
    },
  })

  const router = useRouter()

  async function onSubmit(values: FormValues) {
    try {
      setLoading(true)

      if (!verifyStep) {
        // step 1 → request resend verification
        const { data } = await axios.post("/api/resend-verification/email", {
          email: values.email,
        })

        if (data?.user_id && data?.token && data?.email_verified === false) {
          // populate hidden fields
          form.setValue("userId", data.user_id)
          form.setValue("tokenId", data.token)
          setVerifyStep(true)
        } else {
          form.setError("email", {
            message: data?.message || "Unable to send verification email",
          })
        }
      } else {
        // step 2 → confirm verification
        const { data } = await axios.post("/api/sign-up/confirm", {
          userId: values.userId,
          tokenId: values.tokenId,
          code: values.code,
          email:values.email
        })

        if (data?.success) {
          router.push("/dashboard")
        } else {
          form.setError("code", { message: data?.message || "Verification failed" })
        }
      }
    } catch (err: any) {
      form.setError("email", {
        message: err?.response?.data?.error || "Something went wrong",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <FormCard
      title={verifyStep ? "Confirm Verification" : "Verify Your Email"}
      desc={
        verifyStep
          ? "Enter the code sent to your email"
          : "Enter your email to resend the verification link"
      }
      footer_href="/sign-up"
      footer_label="Don't have an account? Click here"
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-6"
        >
          {!verifyStep && (
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="m@example.com"
                      {...field}
                      disabled={loading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {verifyStep && (
            <>
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Verification Code</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        maxLength={6}
                        placeholder="123456"
                        {...field}
                        disabled={loading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* hidden inputs for userId + tokenId */}
              <Input type="hidden" {...form.register("userId")} />
              <Input type="hidden" {...form.register("tokenId")} />
            </>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading
              ? verifyStep
                ? "Verifying..."
                : "Sending..."
              : verifyStep
              ? "Confirm Code"
              : "Send Verification"}
          </Button>
        </form>
      </Form>
    </FormCard>
  )
}

export default ReVerifyEmailForm
