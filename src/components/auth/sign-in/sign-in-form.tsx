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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { signInSchema } from "@/types/response"
import axios from "axios"
import { useRouter } from "next/navigation"

const baseSchema = signInSchema
type FormValues = z.infer<typeof baseSchema>

const SignInForm = () => {
  const [isMfaEnabled, setIsMfaEnabled] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const router = useRouter()

  const form = useForm<FormValues>({
    resolver: zodResolver(baseSchema),
    defaultValues: {
      email: "",
      password: "",
      code: "",
      token: "",
    },
    mode: "onChange",
  })

  async function onSubmit(values: FormValues) {
    try {
      setLoading(true)
      console.log(values)
      // Strip MFA fields if not required yet
      if (!values.token) {
        delete values.code
        delete values.token
      }

      const { data, status } = await axios.post("/api/sign-in", values)
      
      if (status === 500) {
        form.setError("email", { message: "Internal Server Error" })
        return
      }

      if (data?.success) {
        // MFA case
        if (data?.mfa_enabled) {
          form.setValue("token", data?.token) // store hidden token
          setIsMfaEnabled(true)
          return
        }

        // Final success → redirect
        router.push("/dashboard")
      } else {
        form.setError("password", { message: data?.message || "Invalid credentials" })
      }
    } catch (err: any) {
        if((err?.response?.data?.error as string || "Sign up failed" ).includes('not verified')){
        router.push('/verify-email')
      }
      form.setError("email", { message: err?.response?.data?.error || "Sign in failed" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <FormCard
      title="Welcome Back"
      desc="Sign in with your account to continue"
      footer_href="/sign-up"
      footer_label="Don't have an account? Click here"
    >
      <Form {...form}>
        <form
        method="POST"
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-6"
        >
          {/* Email */}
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

          {/* Password */}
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

          {/* MFA section */}
          {isMfaEnabled && (
            <>
              {/* Code input */}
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
                    <FormDescription>
                      Enter the 6-digit MFA code from your authenticator app.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
      <FormField
                control={form.control}
                name="token"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Verification Code</FormLabel>
                    <FormControl>
                      <Input
                      hidden
                        type="text"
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

          <div className="flex justify-between items-center">
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading
                ? (isMfaEnabled ? "Verifying..." : "Signing in...")
                : (isMfaEnabled ? "Verify MFA" : "Sign In")}
            </Button>
          </div>
        </form>
      </Form>
    </FormCard>
  )
}

export default SignInForm
