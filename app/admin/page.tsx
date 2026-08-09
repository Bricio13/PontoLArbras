"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { 
  Users, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  Search,
  Plus,
  Filter,
  Download,
  MoreVertical,
  LogOut,
  LayoutDashboard,
  UserPlus,
  FileText,
  Settings
} from "lucide-react"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/hooks/use-auth"
import { storage } from "@/lib/storage"
import { User } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { exportToPDF } from "@/lib/export-utils"

const data = [
  { name: 'Seg', horas: 42, extras: 4 },
  { name: 'Ter', horas: 38, extras: 2 },
  { name: 'Qua', horas: 45, extras: 8 },
  { name: 'Qui', horas: 40, extras: 3 },
  { name: 'Sex', horas: 35, extras: 1 },
]

export default function AdminDashboard() {
  const { user, logout, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [users, setUsers] = React.useState<User[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  React.useEffect(() => {
    if (user) {
      setUsers(storage.getUsers())
      setIsLoading(false)
    }
  }, [user])

  const handleExportStats = () => {
    const columns = ['Métrica', 'Valor'];
    const rows = [
      ['Total Funcionários', users.length.toString()],
      ['Presentes Agora', Math.floor(users.length * 0.8).toString()],
      ['Atrasos Hoje', '3'],
      ['Horas Extras (Semana)', '24h']
    ];
    exportToPDF('Relatório de Indicadores - PontoPro', columns, rows, 'indicadores_ponto_pro');
  };

  if (authLoading || !user) return null

  const stats = [
    { label: 'Total Funcionários', value: users.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Presentes Agora', value: Math.floor(users.length * 0.8), icon: Clock, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Atrasos Hoje', value: 3, icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-100' },
    { label: 'Horas Extras (Semana)', value: '24h', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100' },
  ]

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r bg-white md:flex">
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <Clock className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">PontoPro Admin</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          <Button variant="secondary" className="w-full justify-start gap-3">
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => router.push('/admin/employees')}>
            <Users className="h-4 w-4" />
            Funcionários
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => router.push('/admin/reports')}>
            <FileText className="h-4 w-4" />
            Relatórios
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => router.push('/admin/adjustments')}>
            <AlertTriangle className="h-4 w-4" />
            Solicitações
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => router.push('/admin/settings')}>
            <Settings className="h-4 w-4" />
            Configurações
          </Button>
        </nav>
        <div className="border-t p-4">
          <Button variant="ghost" className="w-full justify-start gap-3 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={logout}>
            <LogOut className="h-4 w-4" />
            Sair do Sistema
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="flex h-16 items-center justify-between border-b bg-white px-8">
          <h1 className="text-lg font-semibold">Visão Geral</h1>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" className="gap-2" onClick={handleExportStats}>
              <Download className="h-4 w-4" />
              Exportar
            </Button>
            <Button size="sm" className="gap-2" onClick={() => router.push('/admin/employees/new')}>
              <Plus className="h-4 w-4" />
              Novo Funcionário
            </Button>
          </div>
        </header>

        <div className="p-8">
          {/* Stats Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <Card key={i}>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className={cn("rounded-full p-3", stat.bg, stat.color)}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {/* Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Horas Trabalhadas vs Extras</CardTitle>
                <CardDescription>Resumo dos últimos 5 dias úteis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="horas" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Horas Normais" />
                      <Bar dataKey="extras" fill="#a855f7" radius={[4, 4, 0, 0]} name="Horas Extras" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity / Pending Adjustments */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Solicitações Pendentes</CardTitle>
                  <CardDescription>Ajustes de ponto aguardando aprovação</CardDescription>
                </div>
                <Button variant="link" className="text-primary" onClick={() => router.push('/admin/adjustments')}>Ver todas</Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                          {i === 1 ? 'JS' : i === 2 ? 'MA' : 'RL'}
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {i === 1 ? 'João Silva' : i === 2 ? 'Maria Oliveira' : 'Ricardo Lima'}
                          </p>
                          <p className="text-xs text-muted-foreground">Esquecimento de marcação • 12/04</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="h-8 text-xs">Recusar</Button>
                        <Button size="sm" className="h-8 text-xs">Aprovar</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Employee List Summary */}
          <Card className="mt-8">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Funcionários Recentes</CardTitle>
                <CardDescription>Últimos colaboradores cadastrados no sistema</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar..." className="w-[200px] pl-8" />
                </div>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground">
                      <th className="pb-3 font-medium">Nome</th>
                      <th className="pb-3 font-medium">Cargo / Setor</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Último Ponto</th>
                      <th className="pb-3 text-right"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.slice(0, 5).map((u) => (
                      <tr key={u.id} className="border-b last:border-0 hover:bg-slate-50/50">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                              {u.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                              <p className="font-medium">{u.name}</p>
                              <p className="text-xs text-muted-foreground">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <p>{u.position}</p>
                          <p className="text-xs text-muted-foreground">{u.department}</p>
                        </td>
                        <td className="py-4">
                          <Badge variant={u.status === 'active' ? 'default' : 'secondary'} className={cn(u.status === 'active' ? "bg-green-100 text-green-700 hover:bg-green-100" : "")}>
                            {u.status === 'active' ? 'Ativo' : 'Inativo'}
                          </Badge>
                        </td>
                        <td className="py-4">
                          <p>Hoje, 08:02</p>
                        </td>
                        <td className="py-4 text-right">
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
