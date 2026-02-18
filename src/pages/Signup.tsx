import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const Signup: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { signUp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const validate = () => {
    if (!email || !password || !name) return "Please fill all fields";
    if (!email.includes("@")) return "Please enter a valid email";
    if (password.length < 6) return "Password must be at least 6 characters";
    if (password !== confirm) return "Passwords do not match";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      toast({ variant: "destructive", title: "Sign up failed", description: err });
      return;
    }

    setIsLoading(true);
    try {
      await signUp(email, password, name);
      toast({ title: "Account created", description: `Welcome, ${name}` });
      navigate("/classify", { replace: true });
    } catch (error) {
      console.error("Signup error", error);
      toast({ variant: "destructive", title: "Sign up failed", description: "An error occurred" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface">
      <div className="w-full max-w-xl mx-auto p-8">
        <Card className="p-12 shadow-lg border animate-pop-in will-change-transform text-lg md:text-xl lg:text-xl">
          <div className="mb-6 text-center animate-fade-up anim-delay-40">
            <h1 className="text-4xl font-semibold">Create an account</h1>
            <p className="text-lg text-muted-foreground mt-1">Sign up to start classifying products</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 anim-delay-120" aria-label="Sign up form">
            <div className="animate-fade-up will-change-transform anim-delay-160">
              <Label htmlFor="name" className="text-lg">Full name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required className="text-xl py-3" />
            </div>

            <div className="animate-fade-up will-change-transform anim-delay-220">
              <Label htmlFor="email" className="text-lg">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="text-xl py-3" />
            </div>

            <div className="animate-fade-up will-change-transform anim-delay-300">
              <Label htmlFor="password" className="text-lg">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="text-xl py-3" />
            </div>

            <div className="animate-fade-up will-change-transform anim-delay-360">
              <Label htmlFor="confirm" className="text-lg">Confirm password</Label>
              <Input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required className="text-xl py-3" />
            </div>

            <div className="animate-fade-up anim-delay-420">
              <Button type="submit" className="w-full py-4 text-xl font-semibold" disabled={isLoading}>
                {isLoading ? "Creating account..." : "Create account"}
              </Button>
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
          </p>
        </Card>
      </div>
    </div>
  );
};

export default Signup;
