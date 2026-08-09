"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { ArrowLeft, Send, History as HistoryIcon, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/hooks/use-auth"
import { storage } from "@/lib/storage"
import { AdjustmentRequest, PunchType } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const adjustmentSchema = z.object({
  date: z.string().min(1, "Data é obrigatória"),
  type: z.enum(["entry", "break_start", "break_end", "exit"] as const),
  newTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Horário inválido (HH:mm)"),
  reason: z.string().min(10, "Justificativa deve ter pelo menos 10 caracteres"),
})

export default function AdjustmentsPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [requests, setRequests] = React.useState<AdjustmentRequest[]>([])
  const [isLoading, setIsLoading] = React.useState(false)

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  React.useEffect(() => {
    if (user) {
      setRequests(storage.getAdjustments().filter(r => r.userId === user.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
    }
  }, [user])

  const form = useForm<z.infer<typeof adjustmentSchema>>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      type: "entry",
      newTime: "",
      reason: "",
    },
  })

  async function onSubmit(values: z.infer<typeof adjustmentSchema>) {
    if (!user) return
    setIsLoading(true)
    try {
      const newRequest: AdjustmentRequest = {
        id: Date.now().toString(36),
        userId: user.id,
        ...values,
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
      storage.addAdjustment(newRequest)
      setRequests([newRequest, ...requests])
      form.reset()
      toast.success("Solicitação enviada com sucesso!")
    } catch (error) {
      toast.error("Erro ao enviar solicitação")
    } finally {
      setIsLoading(false)
    }
  }

  if (authLoading || !user) return null

  const getPunchLabel = (type: PunchType) => {
    switch (type) {
      case 'entry': return 'Entrada'
      case 'break_start': return 'Início Intervalo'
      case 'break_end': return 'Fim Intervalo'
      case 'exit': return 'Saída'
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex h-16 items-center justify-between border-b bg-white px-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Solicitar Ajuste de Ponto</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Form Card */}
          <Card>
            <CardHeader>
              <CardTitle>Nova Solicitação</CardTitle>
              <CardDescription>Preencha os dados da marcação que deseja ajustar ou incluir</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Data</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo de Marcação</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione o tipo" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="entry">Entrada</SelectItem>
                              <SelectItem value="break_start">Início Intervalo</SelectItem>
                              <SelectItem value="break_end">Fim Intervalo</SelectItem>
                              <SelectItem value="exit">Saída</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="newTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Horário Correto</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: 08:05" {...field} />
                        </FormControl>
                        <FormDescription>Formato 24h (HH:mm)</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="reason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Justificativa</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Descreva o motivo do ajuste (ex: esquecimento, problema técnico, trabalho externo...)" 
                            className="min-h-[100px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full gap-2" disabled={isLoading}>
                    <Send className="h-4 w-4" />
                    {isLoading ? "Enviando..." : "Enviar Solicitação"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* History Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HistoryIcon className="h-5 w-5" />
                Minhas Solicitações
              </CardTitle>
              <CardDescription>Acompanhe o status dos seus pedidos de ajuste</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {requests.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                    <AlertCircle className="mb-2 h-8 w-8 opacity-20" />
                    <p className="text-sm">Nenhuma solicitação encontrada.</p>
                  </div>
                ) : (
                  requests.map((req) => (
                    <div key={req.id} className="rounded-lg border p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge variant={
                          req.status === 'approved' ? 'default' : 
                          req.status === 'rejected' ? 'destructive' : 'secondary'
                        } className={cn(req.status === 'approved' && "bg-green-100 text-green-700 hover:bg-green-100")}>
                          {req.status === 'approved' ? 'Aprovado' : 
                           req.status === 'rejected' ? 'Recusado' : 'Pendente'}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(req.createdAt), 'dd/MM/yyyy HH:mm')}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-bold">
                          {getPunchLabel(req.type)} em {format(new Date(req.date), 'dd/MM/yyyy')} às {req.newTime}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2 italic">
                          &quot;{req.reason}&quot;
                        </p>
                      </div>
                      {req.reviewComment && (
                        <div className="mt-2 rounded bg-slate-50 p-2 text-xs">
                          <p className="font-semibold">Comentário do RH:</p>
                          <p className="text-muted-foreground">{req.reviewComment}</p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
