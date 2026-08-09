"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns"
import { ptBR } from "date-fns/locale"
import { 
  Users, 
  Download, 
  Calendar as CalendarIcon,
  Filter,
  ArrowLeft,
  FileText,
  Search,
  ChevronRight
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/hooks/use-auth"
import { storage } from "@/lib/storage"
import { User, TimeEntry } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { exportToPDF, exportToExcel, generateEmployeeReportData } from "@/lib/export-utils"

export default function AdminReportsPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [users, setUsers] = React.useState<User[]>([])
  const [entries, setEntries] = React.useState<TimeEntry[]>([])
  const [searchTerm, setSearchTerm] = React.useState("")
  const [selectedMonth, setSelectedMonth] = React.useState(format(new Date(), 'yyyy-MM'))

  React.useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  React.useEffect(() => {
    if (user) {
      setUsers(storage.getUsers())
      setEntries(storage.getEntries())
    }
  }, [user])

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleExportAllPDF = () => {
    const columns = ['Mátricula', 'Nome', 'Setor', 'Total Horas', 'Status'];
    const rows = filteredUsers.map(u => [
      u.registrationNumber,
      u.name,
      u.department,
      '160:00h',
      u.status === 'active' ? 'Ativo' : 'Inativo'
    ]);
    exportToPDF('Relatório Geral de Funcionários', columns, rows, `relatorio_geral_${selectedMonth}`);
  };

  const handleEmployeeExportPDF = (u: User) => {
    const userEntries = entries.filter(e => e.userId === u.id);
    const reportData = generateEmployeeReportData(userEntries, u);
    const columns = ['Data', 'Entrada', 'Início Intervalo', 'Fim Intervalo', 'Saída', 'Total'];
    const rows = reportData.map(d => [d.Data, d.Entrada, d['Início Intervalo'], d['Fim Intervalo'], d.Saída, d.Total]);
    exportToPDF(`Relatório de Ponto - ${u.name}`, columns, rows, `ponto_${u.registrationNumber}_${selectedMonth}`);
  };

  if (authLoading || !user) return null

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex h-16 items-center justify-between border-b bg-white px-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Relatórios de Ponto</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={handleExportAllPDF}>
            <Download className="h-4 w-4" />
            Exportar Geral
          </Button>
        </div>
      </header>

      <main className="p-8">
        <div className="mx-auto max-w-6xl space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Filtros de Relatório</CardTitle>
              <CardDescription>Selecione o período e os funcionários para gerar os relatórios</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[300px]">
                  <label className="text-sm font-medium mb-1 block">Pesquisar Funcionário</label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Nome ou matrícula..." 
                      className="pl-8" 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="w-[200px]">
                  <label className="text-sm font-medium mb-1 block">Mês de Referência</label>
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o mês" />
                    </SelectTrigger>
                    <SelectContent>
                      {[0, 1, 2, 3, 4, 5].map((i) => {
                        const d = subMonths(new Date(), i);
                        const val = format(d, 'yyyy-MM');
                        const label = format(d, 'MMMM yyyy', { locale: ptBR });
                        return <SelectItem key={val} value={val}>{label}</SelectItem>
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resultados</CardTitle>
              <CardDescription>Lista de funcionários filtrados</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground">
                      <th className="pb-3 font-medium">Funcionário</th>
                      <th className="pb-3 font-medium">Matrícula</th>
                      <th className="pb-3 font-medium">Setor</th>
                      <th className="pb-3 font-medium text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="border-b last:border-0 hover:bg-slate-50/50">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                              {u.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <span className="font-medium">{u.name}</span>
                          </div>
                        </td>
                        <td className="py-4 font-mono">{u.registrationNumber}</td>
                        <td className="py-4">{u.department}</td>
                        <td className="py-4 text-right space-x-2">
                          <Button variant="outline" size="sm" onClick={() => handleEmployeeExportPDF(u)}>
                            <Download className="h-3 w-3 mr-1" /> PDF
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => router.push(`/admin/employees/edit/${u.id}`)}>
                            <ChevronRight className="h-4 w-4" />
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
