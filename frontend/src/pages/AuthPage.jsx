import { useState } from "react";
import {
  Ticket,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Info,
  User,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const NAME_REGEX = /^[A-Za-z\s'-]{2,50}$/;
const STRICT_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,72}$/;

export default function AuthPage({
  onLogin,
  onRegister,
  isLoading = false,
  error = "",
}) {
  const [activeTab, setActiveTab] = useState("login");
  const [validationError, setValidationError] = useState("");

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Register form state
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [registerRole, setRegisterRole] = useState("USER");

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setValidationError("");
  };

  const fillDemo = (email, password) => {
    setValidationError("");
    setLoginEmail(email);
    setLoginPassword(password);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const normalizedEmail = loginEmail.trim().toLowerCase();

    if (!normalizedEmail) {
      setValidationError("Email address is required");
      return;
    }

    if (!STRICT_EMAIL_REGEX.test(normalizedEmail)) {
      setValidationError("Please enter a valid email address");
      return;
    }

    if (!loginPassword) {
      setValidationError("Password is required");
      return;
    }

    if (loginPassword.length > 72) {
      setValidationError("Password must be at most 72 characters");
      return;
    }

    setValidationError("");
    onLogin?.({
      email: normalizedEmail,
      password: loginPassword,
      rememberMe,
    });
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const trimmedName = registerName.trim();
    const normalizedEmail = registerEmail.trim().toLowerCase();

    if (!trimmedName) {
      setValidationError("Full name is required");
      return;
    }

    if (!NAME_REGEX.test(trimmedName)) {
      setValidationError(
        "Full name must be 2–50 characters and contain only letters, spaces, hyphens, or apostrophes (no digits)"
      );
      return;
    }

    if (!normalizedEmail) {
      setValidationError("Email address is required");
      return;
    }

    if (!STRICT_EMAIL_REGEX.test(normalizedEmail)) {
      setValidationError("Please enter a valid email address");
      return;
    }

    if (!registerPassword) {
      setValidationError("Password is required");
      return;
    }

    if (!STRONG_PASSWORD_REGEX.test(registerPassword)) {
      setValidationError(
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character (@$!%*?&#^()_-+=)"
      );
      return;
    }

    setValidationError("");
    onRegister?.({
      name: trimmedName,
      email: normalizedEmail,
      password: registerPassword,
      role: registerRole,
    });
  };

  const displayedError = validationError || error;

  return (
    <div className="min-h-screen w-full bg-[#f8f9ff] text-[#0b1c30] flex flex-col items-center justify-center p-4 sm:p-6 antialiased">
      <main className="w-full max-w-[440px] mx-auto">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#4f46e5] flex items-center justify-center shadow-sm">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-[#0b1c30]">
              EventPass
            </span>
          </div>
          <p className="text-sm text-[#464555] text-center">
            Sign in to manage your tickets and bookings
          </p>
        </div>

        {/* Auth Card */}
        <Card className="w-full bg-white border border-[#c7c4d8] rounded-xl shadow-sm">
          <CardContent className="p-6 sm:p-8">
            <Tabs
              value={activeTab}
              onValueChange={handleTabChange}
              className="flex flex-col w-full"
            >
              <TabsList className="grid w-full grid-cols-2 items-center p-1 !h-11 bg-[#eff4ff] rounded-lg border border-[#c7c4d8] mb-6">
                <TabsTrigger
                  value="login"
                  className="w-full h-full py-1.5 px-3 rounded-md text-sm font-medium text-[#464555] data-[state=active]:bg-white data-[state=active]:text-[#0b1c30] data-[state=active]:shadow-sm"
                >
                  Login
                </TabsTrigger>
                <TabsTrigger
                  value="register"
                  className="w-full h-full py-1.5 px-3 rounded-md text-sm font-medium text-[#464555] data-[state=active]:bg-white data-[state=active]:text-[#0b1c30] data-[state=active]:shadow-sm"
                >
                  Create Account
                </TabsTrigger>
              </TabsList>

              {displayedError && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-[#ba1a1a]/30 bg-[#ffdad6] px-3.5 py-2.5 text-sm text-[#93000a]"
                >
                  {displayedError}
                </div>
              )}

              {/* LOGIN PANEL */}
              <TabsContent value="login" className="w-full mt-0">
                <form noValidate onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="login-email"
                      className="text-sm font-medium text-[#0b1c30]"
                    >
                      Email address
                    </Label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#464555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full pl-10 pr-4 h-10 bg-white border-[#c7c4d8] rounded-lg text-sm text-[#0b1c30] placeholder:text-[#777587] focus-visible:ring-[#4f46e5]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label
                        htmlFor="login-password"
                        className="text-sm font-medium text-[#0b1c30]"
                      >
                        Password
                      </Label>
                      <a
                        href="#forgot-password"
                        onClick={(e) => e.preventDefault()}
                        className="text-xs font-medium text-[#3525cd] hover:text-[#4f46e5] whitespace-nowrap transition-colors"
                      >
                        Forgot password?
                      </a>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#464555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="login-password"
                        type={showLoginPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full pl-10 pr-10 h-10 bg-white border-[#c7c4d8] rounded-lg text-sm text-[#0b1c30] placeholder:text-[#777587] focus-visible:ring-[#4f46e5]"
                      />
                      <button
                        type="button"
                        aria-label="Toggle password visibility"
                        onClick={() =>
                          setShowLoginPassword((prev) => !prev)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#464555] hover:text-[#0b1c30] transition-colors"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    <Checkbox
                      id="remember-me"
                      checked={rememberMe}
                      onCheckedChange={(checked) =>
                        setRememberMe(Boolean(checked))
                      }
                      className="border-[#c7c4d8] data-[state=checked]:bg-[#4f46e5] data-[state=checked]:border-[#4f46e5]"
                    />
                    <Label
                      htmlFor="remember-me"
                      className="text-sm font-normal text-[#464555] cursor-pointer"
                    >
                      Keep me signed in
                    </Label>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-10 bg-[#4f46e5] hover:bg-[#3525cd] text-white font-medium rounded-lg shadow-sm flex items-center justify-center gap-2"
                  >
                    <span>{isLoading ? "Signing In..." : "Sign In"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>

                  {/* Quick Demo Credentials */}
                  <div className="mt-5 p-3.5 bg-[#eff4ff] border border-[#c7c4d8] rounded-lg">
                    <div className="flex items-center gap-1.5 mb-2.5">
                      <Info className="w-4 h-4 text-[#3525cd] shrink-0" />
                      <span className="text-xs font-medium text-[#0b1c30]">
                        Quick Demo Credentials
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          fillDemo("user@eventpass.com", "UserPass123!")
                        }
                        className="text-left p-2.5 bg-white border border-[#c7c4d8] rounded-md hover:border-[#4f46e5] transition-colors min-w-0"
                      >
                        <div className="text-[11px] font-semibold text-[#3525cd]">
                          Attendee (User)
                        </div>
                        <div className="text-xs text-[#464555] truncate">
                          user@eventpass.com
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          fillDemo("admin@eventpass.com", "AdminPass123!")
                        }
                        className="text-left p-2.5 bg-white border border-[#c7c4d8] rounded-md hover:border-[#4f46e5] transition-colors min-w-0"
                      >
                        <div className="text-[11px] font-semibold text-[#3525cd]">
                          Organizer (Admin)
                        </div>
                        <div className="text-xs text-[#464555] truncate">
                          admin@eventpass.com
                        </div>
                      </button>
                    </div>
                  </div>
                </form>
              </TabsContent>

              {/* REGISTER PANEL */}
              <TabsContent value="register" className="w-full mt-0">
                <form noValidate onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="register-name"
                      className="text-sm font-medium text-[#0b1c30]"
                    >
                      Full name
                    </Label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#464555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="register-name"
                        type="text"
                        placeholder="Alex Morgan"
                        value={registerName}
                        onChange={(e) => setRegisterName(e.target.value)}
                        className="w-full pl-10 pr-4 h-10 bg-white border-[#c7c4d8] rounded-lg text-sm text-[#0b1c30] placeholder:text-[#777587] focus-visible:ring-[#4f46e5]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="register-email"
                      className="text-sm font-medium text-[#0b1c30]"
                    >
                      Email address
                    </Label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#464555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="register-email"
                        type="email"
                        placeholder="you@example.com"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        className="w-full pl-10 pr-4 h-10 bg-white border-[#c7c4d8] rounded-lg text-sm text-[#0b1c30] placeholder:text-[#777587] focus-visible:ring-[#4f46e5]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="register-password"
                      className="text-sm font-medium text-[#0b1c30]"
                    >
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#464555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="register-password"
                        type={showRegisterPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        className="w-full pl-10 pr-10 h-10 bg-white border-[#c7c4d8] rounded-lg text-sm text-[#0b1c30] placeholder:text-[#777587] focus-visible:ring-[#4f46e5]"
                      />
                      <button
                        type="button"
                        aria-label="Toggle register password visibility"
                        onClick={() =>
                          setShowRegisterPassword((prev) => !prev)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#464555] hover:text-[#0b1c30] transition-colors"
                      >
                        {showRegisterPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="register-role"
                      className="text-sm font-medium text-[#0b1c30]"
                    >
                      Account role
                    </Label>
                    <Select
                      value={registerRole}
                      onValueChange={setRegisterRole}
                    >
                      <SelectTrigger
                        id="register-role"
                        className="w-full h-10 bg-white border-[#c7c4d8] rounded-lg text-sm text-[#0b1c30]"
                      >
                        <SelectValue placeholder="Select account role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USER">Attendee (User)</SelectItem>
                        <SelectItem value="ADMIN">
                          Event Organizer (Admin)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-10 bg-[#4f46e5] hover:bg-[#3525cd] text-white font-medium rounded-lg shadow-sm flex items-center justify-center gap-2"
                  >
                    <span>
                      {isLoading ? "Creating Account..." : "Create Account"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>

                  <p className="text-xs text-[#464555] text-center pt-1">
                    By creating an account, you agree to our{" "}
                    <a
                      href="#terms"
                      onClick={(e) => e.preventDefault()}
                      className="text-[#3525cd] hover:underline"
                    >
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a
                      href="#privacy"
                      onClick={(e) => e.preventDefault()}
                      className="text-[#3525cd] hover:underline"
                    >
                      Privacy Policy
                    </a>
                    .
                  </p>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
