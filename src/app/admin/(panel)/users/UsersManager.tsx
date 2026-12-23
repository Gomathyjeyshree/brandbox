"use client";

import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createUser, deleteUser, setUserRole } from "@/lib/actions/users";
import { useAdminForm, FormMessage, Panel, Select, SubmitButton, TextInput } from "@/components/admin/fields";
import { ConfirmAction } from "@/components/admin/ActionButtons";

type U = { id: string; name: string; email: string; role: "ADMIN" | "EDITOR"; lastLoginAt: string | null };
const ROLES = [{ value: "EDITOR", label: "Editor" }, { value: "ADMIN", label: "Admin" }];
const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export function UsersManager({ users, meId }: { users: U[]; meId: string }) {
  const form = useAdminForm(createUser);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (form.state?.ok) ref.current?.reset();
  }, [form.state]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <ul className="grid content-start gap-2">
        {users.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{u.name} {u.id === meId && <span className="text-xs font-normal text-mute">(you)</span>}</p>
              <p className="truncate text-sm text-mute">{u.email}</p>
              <p className="text-xs text-mute">{u.lastLoginAt ? `Last sign in ${fmt.format(new Date(u.lastLoginAt))}` : "Never signed in"}</p>
            </div>
            {u.id === meId ? (
              <span className="rounded-full bg-paper px-3 py-1 text-xs font-bold">{u.role === "ADMIN" ? "Admin" : "Editor"}</span>
            ) : (
              <>
                <RoleSelect id={u.id} role={u.role} name={u.name} />
                <ConfirmAction action={() => deleteUser(u.id)} confirm={`Delete the account for ${u.email}?`} label={`Delete ${u.name}`} />
              </>
            )}
          </li>
        ))}
      </ul>
      <form ref={ref} onSubmit={form.onSubmit}>
        <Panel title="Add a user">
          <FormMessage state={form.state} />
          <TextInput label="Name" name="name" state={form.state} required />
          <TextInput label="Email" name="email" type="email" state={form.state} autoComplete="off" required />
          <Select label="Role" name="role" options={ROLES} state={form.state} />
          <TextInput label="Temporary password" name="password" type="password" state={form.state} autoComplete="new-password" minLength={10} required hint="At least 10 characters. Ask them to change it after signing in." />
          <SubmitButton pending={form.pending} className="w-fit">Create account</SubmitButton>
        </Panel>
      </form>
    </div>
  );
}

function RoleSelect({ id, role, name }: { id: string; role: U["role"]; name: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <select
      aria-label={`Role for ${name}`}
      value={role}
      disabled={pending}
      onChange={(e) => {
        const v = e.target.value as U["role"];
        start(async () => {
          try {
            await setUserRole(id, v);
            router.refresh();
          } catch (err) {
            alert(err instanceof Error ? err.message : "Could not change role.");
          }
        });
      }}
      className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm font-semibold disabled:opacity-50"
    >
      {ROLES.map((r) => (
        <option key={r.value} value={r.value}>{r.label}</option>
      ))}
    </select>
  );
}
