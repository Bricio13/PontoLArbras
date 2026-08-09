"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Clock } from "lucide-react"

export default function HomePage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.push(user.role === 'admin' ? '/admin' : '/dashboard')
      } else {
        router.push('/login')
      }
    }
  }, [user, isLoading, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-pulse rounded-full bg-primary/10 p-4">
          <Clock className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">PontoPro</h1>
        <p className="text-muted-foreground">Carregando sistema...</p>
      </div>
    </div>
  )
}
