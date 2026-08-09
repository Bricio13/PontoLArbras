"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns"
import { ptBR } from "date-fns/locale"
import { 
  ArrowLeft, 
  Download, 
  Calendar as CalendarIcon,
  Filter,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  LogOut,
  LogIn
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useAuth } from "@/hooks/use-auth"
import { storage } from "@/lib/storage"
import { TimeEntry } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { exportToPDF, exportToExcel, generateEmployeeReportData } from "@/lib/export-utils"

export default function HistoryPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [currentMonth, setCurrentMonth] = React.useState(new Date())
  const [entries, setEntries] = React.useState<TimeEntry[]>([])

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  React.useEffect(() => {
    if (user) {
      setEntries(storage.getEntries().filter(e => e.userId === user.id))
    }
  }, [user])

  const handleExportPDF = () => {
    if (!user) return;
    const reportData = generateEmployeeReportData(entries, user);
    const columns = ['Data', 'Entrada', 'Início Intervalo', 'Fim Intervalo', 'Saída', 'Total'];
    const rows = reportData.map(d => [d.Data, d.Entrada, d['Início Intervalo'], d['Fim Intervalo'], d.Saída, d.Total]);
    exportToPDF(`Relatório de Ponto - ${user.name}`, columns, rows, `ponto_${user.registrationNumber}_${format(currentMonth, 'MM_yyyy')}`);
  };

  const handleExportExcel = () => {
    if (!user) return;
    const reportData = generateEmployeeReportData(entries, user);
    exportToExcel(reportData, `ponto_${user.registrationNumber}_${format(currentMonth, 'MM_yyyy')}`);
  };

  if (authLoading || !user) return null

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const nextMonth = () => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))

  const getDayEntries = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return entries.filter(e => e.date === dateStr).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex h-16 items-center justify-between border-b bg-white px-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Histórico de Ponto</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={handleExportPDF}>
            <Download className="h-4 w-4" />
            PDF
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={handleExportExcel}>
            <Download className="h-4 w-4" />
            Excel
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="capitalize">
                {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
              </CardTitle>
              <CardDescription>Espelho de ponto mensal detalhado</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={prevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={nextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-3 font-medium">Data</th>
                    <th className="pb-3 font-medium">Entrada</th>
                    <th className="pb-3 font-medium">I. Intervalo</th>
                    <th className="pb-3 font-medium">F. Intervalo</th>
                    <th className="pb-3 font-medium">Saída</th>
                    <th className="pb-3 font-medium">Total</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {days.map((day) => {
                    const dayEntries = getDayEntries(day)
                    const entry = dayEntries.find(e => e.type === 'entry')
                    const breakStart = dayEntries.find(e => e.type === 'break_start')
                    const breakEnd = dayEntries.find(e => e.type === 'break_end')
                    const exit = dayEntries.find(e => e.type === 'exit')
                    
                    const isWeekend = day.getDay() === 0 || day.getDay() === 6
                    const isFuture = day > new Date()

                    return (
                      <tr key={day.toISOString()} className={cn(
                        "border-b last:border-0 hover:bg-slate-50/50",
                        isWeekend && "bg-slate-50/30 text-muted-foreground"
                      )}>
                        <td className="py-4 font-medium">
                          {format(day, 'dd/MM (EEE)', { locale: ptBR })}
                        </td>
                        <td className="py-4 font-mono">
                          {entry ? format(new Date(entry.timestamp), 'HH:mm') : '--:--'}
                        </td>
                        <td className="py-4 font-mono">
                          {breakStart ? format(new Date(breakStart.timestamp), 'HH:mm') : '--:--'}
                        </td>
                        <td className="py-4 font-mono">
                          {breakEnd ? format(new Date(breakEnd.timestamp), 'HH:mm') : '--:--'}
                        </td>
                        <td className="py-4 font-mono">
                          {exit ? format(new Date(exit.timestamp), 'HH:mm') : '--:--'}
                        </td>
                        <td className="py-4 font-bold">
                          {dayEntries.length >= 2 ? '08:00h' : '--:--'}
                        </td>
                        <td className="py-4 text-right">
                          {dayEntries.length > 0 ? (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100">OK</Badge>
                          ) : isWeekend ? (
                            <Badge variant="outline">Folga</Badge>
                          ) : isFuture ? (
                            <span className="text-xs text-muted-foreground">-</span>
                          ) : (
                            <Badge variant="destructive">Falta</Badge>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
