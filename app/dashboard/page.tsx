"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { 
  Clock, 
  LogOut, 
  History, 
  Calendar as CalendarIcon, 
  MapPin, 
  User as UserIcon,
  CheckCircle2,
  AlertCircle,
  Coffee,
  LogIn
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/hooks/use-auth"
import { storage } from "@/lib/storage"
import { TimeEntry, PunchType } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function DashboardPage() {
  const { user, logout, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [currentTime, setCurrentTime] = React.useState(new Date())
  const [todayEntries, setTodayEntries] = React.useState<TimeEntry[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  React.useEffect(() => {
    if (user) {
      const entries = storage.getEntries()
      const today = format(new Date(), 'yyyy-MM-dd')
      const filtered = entries.filter(e => e.userId === user.id && e.date === today)
      setTodayEntries(filtered.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()))
      setIsLoading(false)
    }
  }, [user])

  const getPunchLabel = (type: PunchType) => {
    switch (type) {
      case 'entry': return 'Entrada'
      case 'break_start': return 'Início Intervalo'
      case 'break_end': return 'Fim Intervalo'
      case 'exit': return 'Saída'
    }
  }

  const getStatus = () => {
    if (todayEntries.length === 0) return { label: 'Aguardando Entrada', color: 'text-muted-foreground', icon: LogIn }
    const lastEntry = todayEntries[todayEntries.length - 1]
    
    switch (lastEntry.type) {
      case 'entry': return { label: 'Em Expediente', color: 'text-green-600', icon: CheckCircle2 }
      case 'break_start': return { label: 'Em Intervalo', color: 'text-orange-500', icon: Coffee }
      case 'break_end': return { label: 'Retornou do Intervalo', color: 'text-green-600', icon: CheckCircle2 }
      case 'exit': return { label: 'Expediente Encerrado', color: 'text-blue-600', icon: LogOut }
      default: return { label: 'Status Desconhecido', color: 'text-muted-foreground', icon: AlertCircle }
    }
  }

  const getNextPunchType = React.useCallback(() => {
    if (todayEntries.length === 0) return 'entry' as PunchType
    const lastEntry = todayEntries[todayEntries.length - 1]
    if (lastEntry.type === 'entry') return 'break_start' as PunchType
    if (lastEntry.type === 'break_start') return 'break_end' as PunchType
    if (lastEntry.type === 'break_end') return 'exit' as PunchType
    return null // Already exited
  }, [todayEntries])

  const handlePunch = React.useCallback(async () => {
    const nextType = getNextPunchType()
    if (!nextType) {
      toast.error("Expediente já encerrado por hoje")
      return
    }

    setIsLoading(true)
    
    // Get geolocation if possible
    let location = undefined
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
      })
      location = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude
      }
    } catch (e) {
      console.warn("Could not get location", e)
    }

    const newEntry: TimeEntry = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user?.id || '',
      date: format(new Date(), 'yyyy-MM-dd'),
      type: nextType,
      timestamp: new Date().toISOString(),
      location
    }

    storage.addEntry(newEntry)
    setTodayEntries(prev => [...prev, newEntry])
    setIsLoading(false)
    toast.success(`Marcação de ${getPunchLabel(nextType)} realizada!`)
  }, [user, getNextPunchType])

  if (authLoading || !user) return null

  const status = getStatus()
  const nextType = getNextPunchType()

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-10 border-bottom bg-white px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">PontoPro</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden text-right md:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.position}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={logout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-4 md:p-6">
        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Clock Card */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Registro de Ponto</span>
                <span className="text-sm font-normal text-muted-foreground">
                  {format(currentTime, "EEEE, d 'de' MMMM", { locale: ptBR })}
                </span>
              </CardTitle>
              <CardDescription>Registre suas marcações diárias com precisão</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center space-y-8 py-10">
              <div className="text-center">
                <h2 className="text-6xl font-bold tracking-tighter text-slate-900">
                  {format(currentTime, "HH:mm:ss")}
                </h2>
                <div className={cn("mt-4 flex items-center justify-center gap-2 font-medium", status.color)}>
                  <status.icon className="h-5 w-5" />
                  <span>{status.label}</span>
                </div>
              </div>

              <div className="flex w-full max-w-xs flex-col gap-3">
                <Button 
                  size="lg" 
                  className="h-16 text-lg font-bold" 
                  disabled={!nextType || isLoading}
                  onClick={handlePunch}
                >
                  {nextType ? `Bater ${getPunchLabel(nextType)}` : 'Jornada Concluída'}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  <MapPin className="inline h-3 w-3 mr-1" />
                  Sua localização será registrada automaticamente
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Today's History */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Marcações de Hoje</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todayEntries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                    <History className="mb-2 h-8 w-8 opacity-20" />
                    <p className="text-sm">Nenhuma marcação realizada hoje.</p>
                  </div>
                ) : (
                  todayEntries.map((entry, i) => (
                    <div key={entry.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full",
                          entry.type === 'entry' || entry.type === 'break_end' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                        )}>
                          {entry.type === 'entry' && <LogIn className="h-4 w-4" />}
                          {entry.type === 'break_start' && <Coffee className="h-4 w-4" />}
                          {entry.type === 'break_end' && <LogIn className="h-4 w-4" />}
                          {entry.type === 'exit' && <LogOut className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{getPunchLabel(entry.type)}</p>
                          <p className="text-xs text-muted-foreground">Registrado via Web</p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-bold">
                        {format(new Date(entry.timestamp), 'HH:mm')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="md:col-span-3">
            <CardContent className="grid gap-4 p-6 sm:grid-cols-2 md:grid-cols-4">
              <div className="flex items-center gap-4 rounded-lg border p-4">
                <div className="rounded-full bg-blue-100 p-2 text-blue-700">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Horas Hoje</p>
                  <p className="text-lg font-bold">07:45h</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg border p-4">
                <div className="rounded-full bg-purple-100 p-2 text-purple-700">
                  <History className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Banco de Horas</p>
                  <p className="text-lg font-bold text-green-600">+12:30h</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg border p-4">
                <div className="rounded-full bg-orange-100 p-2 text-orange-700">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Atrasos (Mês)</p>
                  <p className="text-lg font-bold">00:15h</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg border p-4">
                <div className="rounded-full bg-green-100 p-2 text-green-700">
                  <CalendarIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Dias Trabalhados</p>
                  <p className="text-lg font-bold">18/22</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex gap-4 overflow-x-auto pb-2">
          <Button variant="outline" className="flex-shrink-0 gap-2" onClick={() => router.push('/dashboard/history')}>
            <History className="h-4 w-4" />
            Histórico Completo
          </Button>
          <Button variant="outline" className="flex-shrink-0 gap-2" onClick={() => router.push('/dashboard/adjustments')}>
            <AlertCircle className="h-4 w-4" />
            Solicitar Ajuste
          </Button>
          <Button variant="outline" className="flex-shrink-0 gap-2" onClick={() => router.push('/dashboard/profile')}>
            <UserIcon className="h-4 w-4" />
            Meu Perfil
          </Button>
        </div>
      </main>
    </div>
  )
}
