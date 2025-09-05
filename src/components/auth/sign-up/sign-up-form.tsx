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
import { signUpSchema } from "@/types/response"
import axios from "axios"
import { useRouter } from "next/navigation"

type FormValues = z.infer<typeof signUpSchema>

const SignUpForm = () => {
  const [verifyStep, setVerifyStep] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()

  const form = useForm<FormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
      userId: "",
      tokenId: "",
      code: "",
    },
    mode: "onChange",
  })

  async function onSubmit(values: FormValues) {
    try {
      setLoading(true)

      if (verifyStep) {
        // verifying code → no password
        delete values.password
        delete values.name

        const { data } = await axios.post("/api/sign-up/confirm", values)

        if (data?.success) {
          router.push("/dashboard")
        } else {
          form.setError("code", { message: data?.message || "Verification failed" })
        }
      } else {
        // initial signup → no code/userId/tokenId
        delete values.code
        delete values.userId
        delete values.tokenId

        const { data } = await axios.post("/api/sign-up", values)

        if (data?.user_id && data?.token && data?.email_verified === false) {
          // switch to verification step
          form.setValue("userId", data.user_id)
          form.setValue("tokenId", data.token)
          setVerifyStep(true)
        } else {
          form.setError("email", { message: data?.message || "Sign up failed" })
        }
      }
    } catch (err: any) {
    
      form.setError("email", { message: err?.response?.data?.error || "Sign up failed" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <FormCard
      title={verifyStep ? "Verify Email" : "Create Account"}
      desc={verifyStep ? "Enter the verification code sent to your email" : "Sign up to get started"}
      footer_href="/sign-in"
      footer_label="Already have an account? Click here"
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-6"
        >
          {/* Step 1 → normal sign up */}
          {!verifyStep && (
            <>
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} disabled={loading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="m@example.com" {...field} disabled={loading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        {...field}
                        disabled={loading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}

          {/* Step 2 → verify code */}
          {verifyStep && (
            <>
             <FormField
             disabled={verifyStep}
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                                 
                      placeholder="m@example.com" {...field} disabled={loading||verifyStep} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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

              {/* hidden fields */}
              <FormField
                control={form.control}
                name="userId"
                render={({ field }) => (
                  <FormItem className="hidden">
                    <FormControl>
                      <Input hidden {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tokenId"
                render={({ field }) => (
                  <FormItem className="hidden">
                    <FormControl>
                      <Input hidden {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </>
          )}

          <div className="flex justify-between items-center">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? (verifyStep ? "Verifying..." : "Creating account...")
                : (verifyStep ? "Verify Code" : "Sign Up")}
            </Button>
          </div>
        </form>
      </Form>
    </FormCard>
  )
}

export default SignUpForm
