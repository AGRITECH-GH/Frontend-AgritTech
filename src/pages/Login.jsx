import { motion } from "framer-motion";
import { Navigate, useLocation } from "react-router-dom";
import { authService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import { Alert } from "@/components/ui/Alert";
import { getSafeRedirect, getSignUpPath } from "@/lib/authRedirect";
import { describeOAuthError, getLoginDestination } from "@/lib/loginForm";
import { useLoginForm } from "@/hooks/useLoginForm";
import LoginImagePanel from "@/components/auth/login/LoginImagePanel";
import MobileBrandBar from "@/components/auth/login/MobileBrandBar";
import EmailField from "@/components/auth/login/EmailField";
import LoginPasswordField from "@/components/auth/login/LoginPasswordField";
import RememberMe from "@/components/auth/login/RememberMe";
import SignInButton from "@/components/auth/login/SignInButton";
import GoogleSignIn from "@/components/auth/login/GoogleSignIn";
import LoginFooter from "@/components/auth/login/LoginFooter";
import { formVariants, itemVariants } from "@/components/auth/login/loginStyles";

export default function Login() {
  const location = useLocation();
  const { user } = useAuth();
  const login = useLoginForm();
  const message = login.formError || describeOAuthError(location.search);

  // Someone already signed in has nothing to do here.
  if (user && !login.loading && !login.signedIn) {
    const { path } = getLoginDestination({ role: user.role, redirectPath: getSafeRedirect(location.search) });
    return <Navigate to={path} replace />;
  }

  return (
    <div className="min-h-screen flex">
      <LoginImagePanel />

      <div className="flex-1 flex flex-col bg-white">
        <MobileBrandBar />

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-10">
          <motion.div
            variants={formVariants}
            initial="hidden"
            animate="visible"
            className="w-full max-w-sm"
          >
            <motion.div variants={itemVariants} className="mb-7">
              <h1 className="text-[1.75rem] font-bold text-gray-900 mb-1.5 leading-tight">
                Welcome back
              </h1>
              <p className="text-sm text-gray-500">
                Please enter your details to continue.
              </p>
            </motion.div>

            <form onSubmit={login.submit} noValidate className="space-y-4">
              <div role="alert" aria-live="polite">
                {message && <Alert type="error">{message}</Alert>}
              </div>

              <EmailField
                value={login.form.email}
                error={login.errors.email}
                onValueChange={(value) => login.setField("email", value)}
              />
              <LoginPasswordField
                value={login.form.password}
                error={login.errors.password}
                onValueChange={(value) => login.setField("password", value)}
              />
              <RememberMe
                checked={login.form.rememberMe}
                onChange={(value) => login.setField("rememberMe", value)}
              />
              <SignInButton loading={login.loading} />
            </form>

            <GoogleSignIn onClick={() => authService.signInWithGoogle()} disabled={login.loading} />
            <LoginFooter signUpPath={getSignUpPath(login.redirectPath)} />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
