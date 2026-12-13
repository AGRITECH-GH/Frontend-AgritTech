import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail } from "lucide-react";
import Footer from "@/components/Footer";
import { Alert } from "@/components/ui/Alert";
import { FarmerRegistrationFields } from "@/components/forms/FarmerRegistrationFields";
import { AgentRegistrationFields } from "@/components/forms/AgentRegistrationFields";
import PublicNavbar from "@/components/public/PublicNavbar";
import SignUpSuccess from "@/components/auth/signup/SignUpSuccess";
import GoogleSignUp from "@/components/auth/signup/GoogleSignUp";
import RoleSelector from "@/components/auth/signup/RoleSelector";
import IconTextField from "@/components/auth/signup/IconTextField";
import PasswordField from "@/components/auth/signup/PasswordField";
import TermsAgreement from "@/components/auth/signup/TermsAgreement";
import CreateAccountButton from "@/components/auth/signup/CreateAccountButton";
import { cardVariants, itemVariants } from "@/components/auth/signup/signUpStyles";
import { useSignUpForm } from "@/hooks/useSignUpForm";
import { GHANA_REGIONS } from "@/lib/ghanaRegions";
import { getLoginPath, getSafeRedirect } from "@/lib/authRedirect";

export default function SignUp() {
  const location = useLocation();
  const redirectPath = getSafeRedirect(location.search);
  const loginPath = getLoginPath(redirectPath);
  const signUp = useSignUpForm({ redirectPath });
  const { form, errors, setField } = signUp;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "#f0f2ec" }}
    >
      <PublicNavbar loginPath={loginPath} />

      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <AnimatePresence mode="wait">
          {signUp.nextStep ? (
            <SignUpSuccess
              key="success"
              name={form.name.trim()}
              email={form.email.trim()}
              nextStep={signUp.nextStep}
            />
          ) : (
            <motion.div
              key="form"
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              className="w-full max-w-md rounded-2xl bg-white p-5 shadow-sm sm:p-8"
            >
              {/* Heading */}
              <motion.div variants={itemVariants} className="text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-1">
                  Create your account
                </h1>
                <p className="text-sm text-gray-500">
                  Select a user type first, then continue with Google or manual sign-up.
                </p>
              </motion.div>

              <GoogleSignUp
                disabled={signUp.loading}
                onClick={signUp.continueWithGoogle}
              />

              <form onSubmit={signUp.submit} noValidate>
                {errors.form && (
                  <div role="alert" className="mb-5">
                    <Alert type="error">{errors.form}</Alert>
                  </div>
                )}

                <RoleSelector
                  value={signUp.selectedRole}
                  error={errors.role}
                  onSelect={signUp.selectRole}
                />

                <IconTextField
                  id="signup-name"
                  label="Full Name"
                  icon={User}
                  type="text"
                  value={form.name}
                  onValueChange={(value) => setField("name", value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  error={errors.name}
                />

                <IconTextField
                  id="signup-email"
                  label="Email Address"
                  icon={Mail}
                  type="email"
                  value={form.email}
                  onValueChange={(value) => setField("email", value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  spellCheck={false}
                  error={errors.email}
                />

                <AnimatePresence>
                  {signUp.isFarmer && (
                    <FarmerRegistrationFields form={form} errors={errors} onFieldChange={setField} regions={GHANA_REGIONS} />
                  )}

                  {signUp.isAgent && (
                    <AgentRegistrationFields
                      form={form}
                      commissionRange={signUp.commissionRange}
                      errors={errors}
                      onFieldChange={setField}
                      regions={GHANA_REGIONS}
                    />
                  )}
                </AnimatePresence>

                <PasswordField
                  value={form.password}
                  error={errors.password}
                  onValueChange={(value) => setField("password", value)}
                />

                <TermsAgreement
                  checked={signUp.agreed}
                  error={errors.terms}
                  onChange={signUp.setAgreement}
                />

                <CreateAccountButton
                  loading={signUp.loading}
                  disabled={signUp.loading}
                />
              </form>

              {/* Login link */}
              <motion.p
                variants={itemVariants}
                className="text-center text-sm text-gray-600 mt-5"
              >
                Already have an account?{" "}
                <Link
                  to={loginPath}
                  className="text-green-600 font-bold hover:underline"
                >
                  Log In
                </Link>
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
