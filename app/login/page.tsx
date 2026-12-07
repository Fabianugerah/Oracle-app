import { login } from "@/app/auth/actions";
import AuthForm from "@/components/auth-form";

export default async function LoginPage({
  searchParams,
}: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <AuthForm mode="login" action={login} error={error} />;
}