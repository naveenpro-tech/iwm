"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { 
  Film, 
  Users, 
  TrendingUp, 
  Award, 
  Star, 
  Heart, 
  MessageCircle,
  Search,
  Sparkles,
  Globe,
  Zap,
  Shield
} from "lucide-react"

export function LandingPage() {
  const features = [
    {
      icon: Film,
      title: "Discover Movies",
      description: "Explore thousands of movies from around the world with detailed information and reviews"
    },
    {
      icon: Users,
      title: "Connect with Talent",
      description: "Network with actors, directors, and industry professionals in one platform"
    },
    {
      icon: TrendingUp,
      title: "Social Feed",
      description: "Share your thoughts, reviews, and connect with fellow cinema enthusiasts"
    },
    {
      icon: Award,
      title: "Industry Insights",
      description: "Stay updated with awards, festivals, and industry news"
    },
    {
      icon: Search,
      title: "Advanced Search",
      description: "Find exactly what you're looking for with powerful search and filters"
    },
    {
      icon: Heart,
      title: "Personalized Lists",
      description: "Create watchlists, favorites, and custom collections"
    }
  ]

  const stats = [
    { number: "10,000+", label: "Movies" },
    { number: "5,000+", label: "Talent Profiles" },
    { number: "50,000+", label: "Reviews" },
    { number: "100+", label: "Countries" }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-siddu-bg-dark via-siddu-bg-card to-siddu-bg-dark">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-siddu-accent/10 via-transparent to-purple-500/10" />
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-siddu-accent/20 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.5, 0.3, 0.5],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex items-center justify-center mb-6"
          >
            <Film className="h-16 w-16 text-siddu-accent" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6"
          >
            Welcome to{" "}
            <span className="bg-gradient-to-r from-siddu-accent to-purple-500 bg-clip-text text-transparent">
              Siddu Platform
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl md:text-2xl text-siddu-text-muted mb-12 max-w-3xl mx-auto"
          >
            Your ultimate destination for discovering movies, connecting with talent, 
            and engaging with the global cinema community
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link href="/auth/signup">
              <Button 
                size="lg" 
                className="bg-siddu-accent hover:bg-siddu-accent/90 text-white px-8 py-6 text-lg font-semibold rounded-full shadow-lg shadow-siddu-accent/50 hover:shadow-xl hover:shadow-siddu-accent/60 transition-all"
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Get Started Free
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button 
                size="lg" 
                variant="outline"
                className="border-2 border-siddu-accent text-siddu-accent hover:bg-siddu-accent/10 px-8 py-6 text-lg font-semibold rounded-full"
              >
                Sign In
              </Button>
            </Link>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1 }}
            className="mt-20"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-siddu-text-muted"
            >
              <div className="text-sm mb-2">Scroll to explore</div>
              <div className="w-6 h-10 border-2 border-siddu-accent rounded-full mx-auto flex items-start justify-center p-2">
                <motion.div
                  animate={{ y: [0, 12, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-1.5 h-1.5 bg-siddu-accent rounded-full"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-siddu-bg-card/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-bold text-siddu-accent mb-2">
                  {stat.number}
                </div>
                <div className="text-siddu-text-muted text-sm md:text-base">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-xl text-siddu-text-muted max-w-2xl mx-auto">
              Powerful features to enhance your cinema experience
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-siddu-bg-card border border-siddu-border rounded-xl p-6 hover:border-siddu-accent/50 transition-all hover:shadow-lg hover:shadow-siddu-accent/10"
              >
                <div className="bg-siddu-accent/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-siddu-accent" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-siddu-text-muted">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-siddu-accent/20 via-purple-500/20 to-siddu-accent/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl text-siddu-text-muted mb-8">
              Join thousands of cinema enthusiasts and industry professionals
            </p>
            <Link href="/auth/signup">
              <Button 
                size="lg" 
                className="bg-siddu-accent hover:bg-siddu-accent/90 text-white px-12 py-6 text-lg font-semibold rounded-full shadow-lg shadow-siddu-accent/50 hover:shadow-xl hover:shadow-siddu-accent/60 transition-all"
              >
                <Zap className="mr-2 h-5 w-5" />
                Create Free Account
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-siddu-bg-dark border-t border-siddu-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center mb-4">
                <Film className="h-6 w-6 text-siddu-accent mr-2" />
                <span className="text-white font-bold text-lg">Siddu</span>
              </div>
              <p className="text-siddu-text-muted text-sm">
                Your ultimate cinema platform
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-siddu-text-muted text-sm">
                <li><Link href="/movies" className="hover:text-siddu-accent transition-colors">Movies</Link></li>
                <li><Link href="/talent-hub" className="hover:text-siddu-accent transition-colors">Talent Hub</Link></li>
                <li><Link href="/pulse" className="hover:text-siddu-accent transition-colors">Pulse</Link></li>
                <li><Link href="/awards" className="hover:text-siddu-accent transition-colors">Awards</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-siddu-text-muted text-sm">
                <li><Link href="/about" className="hover:text-siddu-accent transition-colors">About</Link></li>
                <li><Link href="/help" className="hover:text-siddu-accent transition-colors">Help</Link></li>
                <li><Link href="/privacy" className="hover:text-siddu-accent transition-colors">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-siddu-accent transition-colors">Terms</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Connect</h4>
              <ul className="space-y-2 text-siddu-text-muted text-sm">
                <li><a href="#" className="hover:text-siddu-accent transition-colors">Twitter</a></li>
                <li><a href="#" className="hover:text-siddu-accent transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-siddu-accent transition-colors">Facebook</a></li>
                <li><a href="#" className="hover:text-siddu-accent transition-colors">LinkedIn</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-siddu-border pt-8 text-center text-siddu-text-muted text-sm">
            <p>&copy; 2025 Siddu Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

