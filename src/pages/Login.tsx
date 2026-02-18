import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Github } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signIn(email, password);
  toast({ title: "Signed in", description: `Welcome back, ${email}` });
  navigate("/classify", { replace: true });
    } catch (err) {
      console.error("Sign in failed", err);
      toast({ variant: "destructive", title: "Sign in failed", description: "Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary/20 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float opacity-30"></div>
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-float opacity-20 anim-delay-1s"></div>
      
      <div className="w-full max-w-xl mx-auto p-8 relative z-10">
  <Card className="p-12 shadow-lg border animate-pop-in will-change-transform text-lg md:text-xl lg:text-xl backdrop-blur-sm bg-card/95 hover:shadow-xl transition-shadow duration-300">
          <div className="mb-6 text-center animate-fade-up anim-delay-40">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-md bg-gradient-to-br from-primary to-accent text-white mx-auto mb-3 shadow-lg animate-glow">
              <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7 10V8C7 6.89543 7.89543 6 9 6H15C16.1046 6 17 6.89543 17 8V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 10H19C19.5523 10 20 10.4477 20 11V20C20 20.5523 19.5523 21 19 21H5C4.44772 21 4 20.5523 4 20V11C4 10.4477 4.44772 10 5 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 13V18M12 13V18M15 13V18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="12" cy="7" r="1" fill="currentColor" />
              </svg>
            </div>
            <h1 className="text-4xl font-semibold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Sign in to Classify my Wares</h1>
            <p className="text-lg text-muted-foreground mt-1">Secure access to product classification tools</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6" aria-label="Sign in form">
            <div className="animate-fade-up will-change-transform anim-delay-160">
              <Label htmlFor="email" className="text-lg">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                aria-required
                className="text-xl py-3 transition-all duration-200 hover:border-primary/50 focus:border-primary"
              />
            </div>

            <div className="animate-fade-up will-change-transform anim-delay-220">
              <Label htmlFor="password" className="text-lg">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Your secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="text-xl py-3 transition-all duration-200 hover:border-primary/50 focus:border-primary"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm animate-fade-up anim-delay-300">
              <label className="inline-flex items-center gap-2 cursor-pointer hover:text-primary transition-colors duration-200">
                <input type="checkbox" className="h-4 w-4 rounded border cursor-pointer" />
                <span>Remember this device</span>
              </label>
              <Link to="#" className="text-primary hover:text-accent transition-colors duration-200">Forgot password?</Link>
            </div>

            <div className="animate-fade-up anim-delay-360">
              <Button type="submit" className="w-full py-4 text-xl font-semibold bg-gradient-to-r from-primary to-accent hover:shadow-lg transition-all duration-300 hover:-translate-y-1 active:translate-y-0" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign in"}
              </Button>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground animate-fade-up anim-delay-400">
            Don't have an account? <Link to="/signup" className="text-primary hover:text-accent transition-colors duration-200 font-medium">Get started</Link>
          </p>
        </Card>
      </div>
    </div>
  );
};

export default Login;
