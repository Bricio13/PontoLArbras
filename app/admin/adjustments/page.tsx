"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search, 
  Filter, 
  FileText,
  User as UserIcon,
  MessageSquare
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/use-auth"
import { storage } from "@/lib/storage"
import { AdjustmentRequest, User, TimeEntry } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function AdminAdjustmentsPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()

  const [requests, setRequests] = React.useState<AdjustmentRequest[]>([])
  const [users, setUsers] = React.useState<User[]>([])
  const [filterStatus, setFilterStatus] = React.useState<'all' | 'pending' | 'approved' | 'rejected'>('all')
  const [searchTerm, setSearchTerm] = React.useState('')

  React.useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  React.useEffect(() => {
    if (user) {
      setRequests(storage.getAdjustments())
      setUsers(storage.getUsers())
    }
  }, [user])

  const getUserName = (userId: string) => {
    const found = users.find(u => u.id === userId)
    return found ? found.name : 'Funcionário Desconhecido'
  }

  const getUserReg = (userId: string) => {
    const found = users.find(u => u.id === userId)
    return found ? found.registrationNumber : '---'
  }

  const handleApprove = (req: AdjustmentRequest) => {
    const updated: AdjustmentRequest = {
      ...req,
      status: 'approved',
      reviewedBy: user?.name || 'Administrador',
      reviewDate: new Date().toISOString()
    }

    // Apply adjustment to entries
    const newEntry: TimeEntry = {
      id: Math.random().toString(36).substr(2, 9),
      userId: req.userId,
      date: req.date,
      type: req.type,
      timestamp: `${req.date}T${req.newTime}:00.000Z`,
      isAdjustment: true,
      adjustedBy: user?.name,
      adjustmentReason: req.reason
    }

    storage.addEntry(newEntry)
    storage.updateAdjustment(updated)
    setRequests(storage.getAdjustments())
    toast.success(`Solicitação de ${getUserName(req.userId)} APROVADA com sucesso!`)
  }

  const handleReject = (req: AdjustmentRequest) => {
    const updated: AdjustmentRequest = {
      ...req,
      status: 'rejected',
      reviewedBy: user?.name || 'Administrador',
      reviewDate: new Date().toISOString()
    }

    storage.updateAdjustment(updated)
    setRequests(storage.getAdjustments())
    toast.error(`Solicitação de ${getUserName(req.userId)} RECUSADA.`)
  }

  const getPunchTypeLabel = (type: string) => {
    switch (type) {
      case 'entry': return 'Entrada'
      case 'break_start': return 'Início Intervalo'
      case 'break_end': return 'Fim Intervalo'
      case 'exit': return 'Saída'
      default: return type
    }
  }

  const filteredRequests = requests.filter(req => {
    const matchesStatus = filterStatus === 'all' || req.status === filterStatus
    const userName = getUserName(req.userId).toLowerCase()
    const userReg = getUserReg(req.userId).toLowerCase()
    const matchesSearch = userName.includes(searchTerm.toLowerCase()) || userReg.includes(searchTerm.toLowerCase())
    return matchesStatus && matchesSearch
  })

  if (authLoading || !user) return null

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b bg-white px-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Solicitações de Ajuste de Ponto</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl p-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Filtros de Pesquisa</CardTitle>
            <CardDescription>Gerencie as solicitações enviadas pelos colaboradores</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[280px]">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar por nome ou matrícula..." 
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                variant={filterStatus === 'all' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setFilterStatus('all')}
              >
                Todas ({requests.length})
              </Button>
              <Button 
                variant={filterStatus === 'pending' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setFilterStatus('pending')}
              >
                Pendentes ({requests.filter(r => r.status === 'pending').length})
              </Button>
              <Button 
                variant={filterStatus === 'approved' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setFilterStatus('approved')}
              >
                Aprovadas
              </Button>
              <Button 
                variant={filterStatus === 'rejected' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setFilterStatus('rejected')}
              >
                Recusadas
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Requests List */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Solicitações</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <Clock className="h-12 w-12 mb-3 opacity-20" />
                <p className="text-base font-medium">Nenhuma solicitação encontrada</p>
                <p className="text-sm">Tente ajustar os filtros ou pesquisar por outro nome.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRequests.map((req) => (
                  <div key={req.id} className="flex flex-col md:flex-row md:items-center justify-between border rounded-lg p-4 bg-white gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-base">{getUserName(req.userId)}</span>
                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                          Mat: {getUserReg(req.userId)}
                        </span>
                        <Badge variant={req.status === 'pending' ? 'secondary' : req.status === 'approved' ? 'default' : 'destructive'}>
                          {req.status === 'pending' ? 'Pendente' : req.status === 'approved' ? 'Aprovado' : 'Recusado'}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-700">
                        <span className="font-medium">Data:</span> {req.date} • <span className="font-medium">Tipo:</span> {getPunchTypeLabel(req.type)} • <span className="font-medium">Novo Horário:</span> {req.newTime}h
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
                        <MessageSquare className="h-3 w-3" />
                        Motivo: &quot;{req.reason}&quot;
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center">
                      {req.status === 'pending' ? (
                        <>
                          <Button size="sm" variant="outline" className="text-red-600 hover:bg-red-50" onClick={() => handleReject(req)}>
                            <XCircle className="h-4 w-4 mr-1" /> Recusar
                          </Button>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleApprove(req)}>
                            <CheckCircle2 className="h-4 w-4 mr-1" /> Aprovar
                          </Button>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Analisado por {req.reviewedBy || 'Admin'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
