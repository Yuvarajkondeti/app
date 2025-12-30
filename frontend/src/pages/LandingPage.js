import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Heart, MessageCircle, Brain, TrendingUp } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function LandingPage({ onLogin }) {
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const response = await axios.post(`${API}${endpoint}`, formData);
      
      toast.success(isLogin ? "Welcome back!" : "Account created successfully!");
      onLogin(response.data.token, response.data.user);
    } catch (error) {
      toast.error(error.response?.data?.detail || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="py-8 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Heart className="w-8 h-8 text-primary" />
            <h1 className="font-serif text-2xl font-semibold text-foreground">MindfulChat</h1>
          </div>
          <Button 
            data-testid="nav-get-started-btn"
            onClick={() => setShowAuth(true)}
            className="rounded-full px-8 py-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
          >
            Get Started
          </Button>
        </nav>

        <div className="py-24 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-4xl mx-auto mb-16"
          >
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-foreground mb-6 tracking-tight">
              Your Safe Space for Mental Wellness
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              AI-powered mental health support that listens, understands, and guides you towards better emotional well-being.
            </p>
            <div className="mt-12">
              <Button 
                data-testid="hero-get-started-btn"
                onClick={() => setShowAuth(true)}
                className="rounded-full px-8 py-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all duration-300"
              >
                Start Your Journey
              </Button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-24">
            {[
              { icon: MessageCircle, title: "AI Chat Support", desc: "Talk anytime, anywhere" },
              { icon: Brain, title: "Mood Tracking", desc: "Monitor your emotional journey" },
              { icon: TrendingUp, title: "Progress Insights", desc: "Visualize your growth" },
              { icon: Heart, title: "Daily Journaling", desc: "Reflect and heal" }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card data-testid={`feature-card-${index}`} className="rounded-2xl border-none shadow-md hover:shadow-lg transition-all duration-300 bg-card p-8">
                  <feature.icon className="w-12 h-12 text-primary mb-4" />
                  <h3 className="font-sans font-semibold text-lg mb-2 text-foreground">{feature.title}</h3>
                  <p className="text-base text-muted-foreground">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAuth && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowAuth(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Card data-testid="auth-modal" className="rounded-2xl border-none shadow-xl bg-card p-8 w-full max-w-md">
                <h2 className="font-serif text-3xl font-semibold text-foreground mb-2">
                  {isLogin ? "Welcome Back" : "Create Account"}
                </h2>
                <p className="text-base text-muted-foreground mb-8">
                  {isLogin ? "Sign in to continue your journey" : "Start your mental wellness journey today"}
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {!isLogin && (
                    <div>
                      <Label htmlFor="name" className="text-foreground font-medium">Name</Label>
                      <Input
                        data-testid="auth-name-input"
                        id="name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="mt-2 rounded-xl border-muted-foreground/20 bg-muted/30 focus:bg-background h-12 px-4"
                        required={!isLogin}
                      />
                    </div>
                  )}

                  <div>
                    <Label htmlFor="email" className="text-foreground font-medium">Email</Label>
                    <Input
                      data-testid="auth-email-input"
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="mt-2 rounded-xl border-muted-foreground/20 bg-muted/30 focus:bg-background h-12 px-4"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="password" className="text-foreground font-medium">Password</Label>
                    <Input
                      data-testid="auth-password-input"
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="mt-2 rounded-xl border-muted-foreground/20 bg-muted/30 focus:bg-background h-12 px-4"
                      required
                    />
                  </div>

                  <Button
                    data-testid="auth-submit-btn"
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full px-8 py-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
                  >
                    {loading ? "Please wait..." : (isLogin ? "Sign In" : "Create Account")}
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  <button
                    data-testid="auth-toggle-btn"
                    onClick={() => setIsLogin(!isLogin)}
                    className="text-primary hover:underline font-medium"
                  >
                    {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                  </button>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}