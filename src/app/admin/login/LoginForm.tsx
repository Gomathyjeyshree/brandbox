"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { login } from "@/lib/actions/auth";
import { FormMessage, SubmitButton, TextInput } from "@/components/admin/fields";

export function LoginForm() {
  const [state, action] = useActionState(login, undefined);
  const next = useSearchParams().get("next") ?? "";
  return (
    <form action={action} className="mt-8 grid gap-4">
      <input type="hidden" name="next" value={next} />
      <FormMessage state={state} />
      <TextInput label="Email" name="email" type="email" autoComplete="username" required />
      <TextInput label="Password" name="password" type="password" autoComplete="current-password" required />
      <SubmitButton className="mt-2 w-full">Sign in</SubmitButton>
    </form>
  );
}
