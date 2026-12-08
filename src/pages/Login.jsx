import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import { authService } from "@/lib";
import { Alert } from "@/components/ui/Alert";
import { getSignUpPath } from "@/lib/authRedirect";
import { describeOAuthError } from "@/lib/loginForm";
import { useLoginForm } from "@/hooks/useLoginForm";
import LoginImagePanel from "@/components/auth/login/LoginImagePanel";
import MobileBrandBar from "@/components/auth/login/MobileBrandBar";
import LoginSuccess from "@/components/auth/login/LoginSuccess";
import EmailField from "@/components/auth/login/EmailField";
import LoginPasswordField from "@/components/auth/login/LoginPasswordField";
import SignInButton from "@/components/auth/login/SignInButton";
import GoogleSignIn from "@/components/auth/login/GoogleSignIn";
import LoginFooter from "@/components/auth/login/LoginFooter";
import { formVariants, itemVariants } from "@/components/auth/login/loginStyles";

export default function Login() {
  const location = useLocation();
  const login = useLoginForm();
  const oauthErrorMessage = describeOAuthError(location.search);

  return (
    <div className="min-h-screen flex">
      <LoginImagePanel />

      <div className="flex-1 flex flex-col bg-white">
        <MobileBrandBar />

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-10">
          <AnimatePresence mode="wait">
            {login.success ? (
              <LoginSuccess onGoHome={login.cancelRedirect} />
            ) : (
              <motion.div
                key="form"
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
                    {oauthErrorMessage && <Alert type="error">{oauthErrorMessage}</Alert>}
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
                  <SignInButton loading={login.loading} />
                </form>

                <GoogleSignIn onClick={() => authService.signInWithGoogle()} />
                <LoginFooter signUpPath={getSignUpPath(login.redirectPath)} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
