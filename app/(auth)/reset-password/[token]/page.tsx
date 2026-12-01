import { ResetPasswordForm } from "@/components/auth/reset-password-form";

// The token is read when wiring, to send with the new password; the form itself doesn't need it yet.
export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
