import Link from "next/link";
import { ArrowRight, Shield, Zap, BarChart3, TrendingUp, Lock, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto max-w-7xl flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/">
            <Logo />
          </Link>
          
          <div className="flex items-center gap-4">
            <Link href="/signin">
              <Button variant="ghost">Sign in</Button>
            </Link>
            <Link href="/signup">
              <Button>Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto max-w-7xl px-4 md:px-6 py-24 md:py-32">
          <div className="flex flex-col items-center text-center space-y-8">
            <div className="inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-medium bg-muted">
              <span className="text-primary mr-2">●</span>
              Paper trading • Learn risk-free
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight max-w-4xl text-balance">
              The smarter way to
              <span className="text-primary"> trade crypto</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl text-balance">
              Practice trading cryptocurrencies with virtual funds. Build your skills, test strategies, and gain confidence before trading with real money.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/signup">
                <Button size="xl" className="gap-2">
                  Start trading free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/signin">
                <Button variant="outline" size="xl">
                  Sign in
                </Button>
              </Link>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Start with $10,000 in virtual funds • No credit card required
            </p>
          </div>
        </div>
        
        {/* Background gradient */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary/5 blur-3xl" />
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-border bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 md:px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "15+", label: "Cryptocurrencies" },
              { value: "$10K", label: "Starting balance" },
              { value: "100%", label: "Free forever" },
              { value: "Real-time", label: "Market data" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything you need to learn trading
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our platform provides all the tools and features you need to practice cryptocurrency trading without any risk.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: "Risk-free practice",
                description: "Trade with virtual funds so you can learn and experiment without risking real money."
              },
              {
                icon: Zap,
                title: "Instant execution",
                description: "Experience lightning-fast order execution with our optimized paper trading engine."
              },
              {
                icon: BarChart3,
                title: "Portfolio tracking",
                description: "Monitor your performance with detailed portfolio analytics and P&L tracking."
              },
              {
                icon: TrendingUp,
                title: "Real market prices",
                description: "Practice with real-time cryptocurrency prices from major exchanges."
              },
              {
                icon: Lock,
                title: "Secure by design",
                description: "Your data is protected with enterprise-grade security and encryption."
              },
              {
                icon: Globe,
                title: "Trade anywhere",
                description: "Access your portfolio from any device with our responsive web application."
              },
            ].map((feature) => (
              <Card key={feature.title} className="bg-card border-border">
                <CardContent className="pt-6">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <Card className="bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to start trading?
              </h2>
              <p className="text-lg opacity-90 max-w-2xl mx-auto mb-8">
                Join thousands of traders practicing their skills on TUNX. Sign up today and get $10,000 in virtual funds.
              </p>
              <Link href="/signup">
                <Button size="xl" variant="secondary" className="gap-2">
                  Create free account
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <Logo />
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} TUNX. All rights reserved. This is a paper trading platform for educational purposes only.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
