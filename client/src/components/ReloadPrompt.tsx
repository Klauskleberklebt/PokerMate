import { useRegisterSW } from 'virtual:pwa-register/react'
import { toast } from "sonner";
import { useEffect } from 'react';
import { Button } from "@/components/ui/button";

export function ReloadPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r: any) {
      console.log('SW Registered: ' + r)
    },
    onRegisterError(error: any) {
      console.log('SW registration error', error)
    },
  })

  const close = () => {
    setOfflineReady(false)
    setNeedRefresh(false)
  }

  useEffect(() => {
    if (offlineReady) {
      toast.success("App ready to work offline", {
        description: "You can now use this app without an internet connection.",
        action: {
          label: "Close",
          onClick: close
        }
      })
    }
  }, [offlineReady])

  useEffect(() => {
    if (needRefresh) {
      toast.info("New content available", {
        description: "Click reload to update the app.",
        duration: Infinity,
        action: {
          label: "Reload",
          onClick: () => updateServiceWorker(true)
        },
        cancel: {
          label: "Close",
          onClick: close
        }
      })
    }
  }, [needRefresh, updateServiceWorker])

  return null
}
