"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { RefreshCw, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function UpdateNotification() {
  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false)
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null)

  useEffect(() => {
    // Only run in production and in browser environment
    if (process.env.NODE_ENV !== 'production' || typeof window === 'undefined') {
      return
    }

    // Check if service workers are supported
    if (!('serviceWorker' in navigator)) {
      return
    }

    // Check for service worker updates
    const checkForUpdates = async () => {
      try {
        const registration = await navigator.serviceWorker.getRegistration()

        if (!registration) {
          return
        }

        // Check if there's a waiting service worker
        if (registration.waiting) {
          setWaitingWorker(registration.waiting)
          setShowUpdatePrompt(true)
        }

        // Listen for new service worker installations
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing

          if (!newWorker) {
            return
          }

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker is installed and waiting
              setWaitingWorker(newWorker)
              setShowUpdatePrompt(true)
            }
          })
        })

        // Check for updates periodically (every 30 minutes)
        const updateInterval = setInterval(() => {
          registration.update()
        }, 30 * 60 * 1000)

        return () => clearInterval(updateInterval)
      } catch (error) {
        console.error('Error checking for service worker updates:', error)
      }
    }

    checkForUpdates()
  }, [])

  const handleUpdate = () => {
    if (waitingWorker) {
      // Tell the waiting service worker to skip waiting and become active
      waitingWorker.postMessage({ type: 'SKIP_WAITING' })

      // Listen for the controlling service worker to change
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        // Reload the page to use the new service worker
        window.location.reload()
      })
    } else {
      // Fallback: just reload the page
      window.location.reload()
    }
  }

  const dismissPrompt = () => {
    setShowUpdatePrompt(false)
    // Store dismissal in session storage to prevent showing again this session
    sessionStorage.setItem('updatePromptDismissed', 'true')
  }

  return (
    <AnimatePresence>
      {showUpdatePrompt && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-[#282828] rounded-lg shadow-lg z-50"
        >
          <div className="p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 p-2 bg-[#00BFFF] rounded-full mr-3">
                <RefreshCw className="text-white" size={20} />
              </div>

              <div className="flex-1">
                <h3 className="text-white font-medium">Update Available</h3>
                <p className="text-[#E0E0E0] text-sm mt-1">
                  A new version of Siddu is available. Refresh to get the latest features and improvements.
                </p>

                <div className="mt-3 flex items-center justify-end space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={dismissPrompt}
                    className="text-[#A0A0A0] hover:text-white hover:bg-[#333]"
                  >
                    Later
                  </Button>

                  <Button size="sm" onClick={handleUpdate} className="bg-[#00BFFF] hover:bg-[#00A0E0] text-white">
                    Update Now
                  </Button>
                </div>
              </div>

              <button onClick={dismissPrompt} className="ml-2 text-[#A0A0A0] hover:text-white">
                <X size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
