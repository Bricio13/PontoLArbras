"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { 
  ArrowLeft, 
  Save, 
  Building2, 
  Clock, 
  ShieldCheck, 
  Bell, 
  Database,
  CheckCircle,
  Plus,
  Trash2,
  Pencil,
  AlertTriangle,
  RotateCcw,
  MapPin,
  Camera,
  Smartphone,
  X
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from "@/components/ui/dialog"
import { useAuth } from "@/hooks/use-auth"
import { storage } from "@/lib/storage"
import { CompanySettings, WorkSchedule } from "@/lib/types"

export default function AdminSettingsPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()

  const [settings, setSettings] = React.useState<CompanySettings>({
    companyName: '',
    cnpj: '',
    email: '',
    phone: '',
    address: '',
    requireLocation: true,
    requirePhoto: false,
    allowMobilePunch: true,
    notifyDelays: true,
    notifyAdjustments: true,
    defaultToleranceMinutes: 15
  })

  const [schedules, setSchedules] = React.useState<WorkSchedule[]>([])
  const [isSaving, setIsSaving] = React.useState(false)

  // Confirmation dialog states
  const [scheduleToDelete, setScheduleToDelete] = React.useState<WorkSchedule | null>(null)
  const [showResetConfirm, setShowResetConfirm] = React.useState(false)

  // Schedule form state (new or editing)
  const [editingScheduleId, setEditingScheduleId] = React.useState<string | null>(null)
  const [scheduleForm, setScheduleForm] = React.useState<Omit<WorkSchedule, 'id'>>({
    name: 'Escala Comercial',
    entryTime: '08:00',
    exitTime: '17:00',
    breakDuration: 60,
    tolerance: 15,
    workDays: [1, 2, 3, 4, 5]
  })

  React.useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  React.useEffect(() => {
    if (user) {
      setSettings(storage.getSettings())
      setSchedules(storage.getSchedules())
    }
  }, [user])

  const handleSaveSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setIsSaving(true)
    try {
      storage.saveSettings(settings)
      toast.success("Configurações atualizadas com sucesso!")
    } catch (error) {
      toast.error("Erro ao salvar configurações")
    } finally {
      setIsSaving(false)
    }
  }

  const handleStartAddSchedule = () => {
    setEditingScheduleId(null)
    setScheduleForm({
      name: '',
      entryTime: '08:00',
      exitTime: '17:00',
      breakDuration: 60,
      tolerance: 15,
      workDays: [1, 2, 3, 4, 5]
    })
  }

  const handleStartEditSchedule = (schedule: WorkSchedule) => {
    setEditingScheduleId(schedule.id)
    setScheduleForm({
      name: schedule.name,
      entryTime: schedule.entryTime,
      exitTime: schedule.exitTime,
      breakDuration: schedule.breakDuration,
      tolerance: schedule.tolerance,
      workDays: schedule.workDays || [1, 2, 3, 4, 5]
    })
  }

  const handleSaveSchedule = () => {
    if (!scheduleForm.name.trim()) {
      toast.error("Informe um nome para a escala")
      return
    }

    const scheduleToSave: WorkSchedule = {
      ...scheduleForm,
      id: editingScheduleId || Math.random().toString(36).substr(2, 9)
    }

    storage.saveSchedule(scheduleToSave)
    setSchedules(storage.getSchedules())
    toast.success(editingScheduleId ? "Escala atualizada com sucesso!" : "Nova escala cadastrada com sucesso!")
    handleStartAddSchedule()
  }

  const handleDeleteSchedule = (schedule: WorkSchedule) => {
    if (schedules.length <= 1) {
      toast.error("O sistema deve possuir pelo menos uma escala cadastrada.")
      return
    }
    setScheduleToDelete(schedule)
  }

  const confirmDeleteSchedule = () => {
    if (!scheduleToDelete) return
    if (schedules.length <= 1) {
      toast.error("O sistema deve possuir pelo menos uma escala cadastrada.")
      setScheduleToDelete(null)
      return
    }

    storage.deleteSchedule(scheduleToDelete.id)
    setSchedules(storage.getSchedules())
    if (editingScheduleId === scheduleToDelete.id) {
      handleStartAddSchedule()
    }
    toast.success(`Escala "${scheduleToDelete.name}" excluída com sucesso!`)
    setScheduleToDelete(null)
  }

  const toggleWorkDay = (dayIndex: number) => {
    setScheduleForm(prev => {
      const exists = prev.workDays.includes(dayIndex)
      const updatedDays = exists 
        ? prev.workDays.filter(d => d !== dayIndex)
        : [...prev.workDays, dayIndex].sort()
      return { ...prev, workDays: updatedDays }
    })
  }

  const handleResetDefaults = () => {
    setShowResetConfirm(true)
  }

  const confirmResetDefaults = () => {
    const defaults: CompanySettings = {
      companyName: 'PontoPro Tecnologia Ltda',
      cnpj: '12.345.678/0001-90',
      email: 'contato@pontopro.com.br',
      phone: '(11) 3333-4444',
      address: 'Av. Paulista, 1000 - São Paulo, SP',
      requireLocation: true,
      requirePhoto: false,
      allowMobilePunch: true,
      notifyDelays: true,
      notifyAdjustments: true,
      defaultToleranceMinutes: 15
    }
    setSettings(defaults)
    storage.saveSettings(defaults)
    toast.success("Configurações restauradas com sucesso!")
    setShowResetConfirm(false)
  }

  const handleExportBackup = () => {
    const data = {
      users: storage.getUsers(),
      entries: storage.getEntries(),
      adjustments: storage.getAdjustments(),
      schedules: storage.getSchedules(),
      settings: storage.getSettings(),
      exportedAt: new Date().toISOString()
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `backup_pontopro_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Backup do sistema baixado com sucesso!")
  }

  if (authLoading || !user) return null

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b bg-white px-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Configurações do Sistema</h1>
        </div>
        <Button size="sm" className="gap-2" onClick={handleSaveSettings} disabled={isSaving}>
          <Save className="h-4 w-4" />
          {isSaving ? "Salvando..." : "Salvar Alterações"}
        </Button>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-5xl p-8">
        <Tabs defaultValue="company" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white border">
            <TabsTrigger value="company" className="gap-2">
              <Building2 className="h-4 w-4" />
              Empresa
            </TabsTrigger>
            <TabsTrigger value="schedules" className="gap-2">
              <Clock className="h-4 w-4" />
              Jornadas
            </TabsTrigger>
            <TabsTrigger value="rules" className="gap-2">
              <ShieldCheck className="h-4 w-4" />
              Regras
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="h-4 w-4" />
              Notificações
            </TabsTrigger>
            <TabsTrigger value="system" className="gap-2">
              <Database className="h-4 w-4" />
              Dados
            </TabsTrigger>
          </TabsList>

          {/* Company Info Tab */}
          <TabsContent value="company">
            <Card>
              <CardHeader>
                <CardTitle>Dados da Empresa</CardTitle>
                <CardDescription>
                  Informações institucionais utilizadas nos relatórios e comprovantes de ponto.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Razão Social / Nome da Empresa</Label>
                    <Input 
                      id="companyName" 
                      value={settings.companyName} 
                      onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                      placeholder="Ex: Minha Empresa Ltda"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cnpj">CNPJ</Label>
                    <Input 
                      id="cnpj" 
                      value={settings.cnpj} 
                      onChange={(e) => setSettings({ ...settings, cnpj: e.target.value })}
                      placeholder="00.000.000/0001-00"
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail de Contato do RH</Label>
                    <Input 
                      id="email" 
                      type="email"
                      value={settings.email} 
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      placeholder="rh@suaempresa.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone do Suporte RH</Label>
                    <Input 
                      id="phone" 
                      value={settings.phone} 
                      onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                      placeholder="(11) 99999-9999"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Endereço Principal</Label>
                  <Input 
                    id="address" 
                    value={settings.address} 
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    placeholder="Rua, Número, Bairro - Cidade, Estado"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between border-t px-6 py-4">
                <Button variant="outline" type="button" onClick={handleResetDefaults}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Restaurar Padrões
                </Button>
                <Button type="button" onClick={handleSaveSettings}>
                  Salvar
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Schedules Tab */}
          <TabsContent value="schedules" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Escalas de Trabalho Cadastradas</CardTitle>
                <CardDescription>
                  Defina as jornadas de trabalho padrão atribuídas aos colaboradores.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="divide-y rounded-md border">
                  {schedules.map((schedule) => (
                    <div key={schedule.id} className="flex items-center justify-between p-4 hover:bg-slate-50/50">
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-900">{schedule.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {schedule.entryTime} às {schedule.exitTime} • Intervalo: {schedule.breakDuration} min • Tolerância: {schedule.tolerance} min
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full font-medium hidden sm:inline-block">
                          {(schedule.workDays || []).length} dias/semana
                        </span>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="gap-1 h-8 text-xs" 
                          onClick={() => handleStartEditSchedule(schedule)}
                        >
                          <Pencil className="h-3.5 w-3.5 text-slate-600" />
                          Editar
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="gap-1 h-8 text-xs text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700" 
                          onClick={() => handleDeleteSchedule(schedule)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Excluir
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Add / Edit schedule card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>
                    {editingScheduleId ? "Editar Escala de Trabalho" : "Adicionar Nova Escala"}
                  </CardTitle>
                  <CardDescription>
                    {editingScheduleId ? "Altere as configurações da jornada selecionada" : "Cadastre um novo padrão de jornada de trabalho"}
                  </CardDescription>
                </div>
                {editingScheduleId && (
                  <Button variant="ghost" size="sm" className="gap-1 text-slate-500" onClick={handleStartAddSchedule}>
                    <X className="h-4 w-4" /> Cancelar Edição
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>Nome da Escala</Label>
                    <Input 
                      placeholder="Ex: Comercial 40h"
                      value={scheduleForm.name} 
                      onChange={(e) => setScheduleForm({ ...scheduleForm, name: e.target.value })} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Horário Entrada</Label>
                    <Input 
                      type="time" 
                      value={scheduleForm.entryTime} 
                      onChange={(e) => setScheduleForm({ ...scheduleForm, entryTime: e.target.value })} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Horário Saída</Label>
                    <Input 
                      type="time" 
                      value={scheduleForm.exitTime} 
                      onChange={(e) => setScheduleForm({ ...scheduleForm, exitTime: e.target.value })} 
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Duração do Intervalo (Minutos)</Label>
                    <Input 
                      type="number" 
                      value={scheduleForm.breakDuration} 
                      onChange={(e) => setScheduleForm({ ...scheduleForm, breakDuration: Number(e.target.value) })} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tolerância Geral (Minutos)</Label>
                    <Input 
                      type="number" 
                      value={scheduleForm.tolerance} 
                      onChange={(e) => setScheduleForm({ ...scheduleForm, tolerance: Number(e.target.value) })} 
                    />
                  </div>
                </div>

                {/* Days of week selector */}
                <div className="space-y-2 pt-2">
                  <Label>Dias de Trabalho</Label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { index: 1, label: "Segunda" },
                      { index: 2, label: "Terça" },
                      { index: 3, label: "Quarta" },
                      { index: 4, label: "Quinta" },
                      { index: 5, label: "Sexta" },
                      { index: 6, label: "Sábado" },
                      { index: 0, label: "Domingo" },
                    ].map((day) => {
                      const isSelected = scheduleForm.workDays.includes(day.index)
                      return (
                        <button
                          key={day.index}
                          type="button"
                          onClick={() => toggleWorkDay(day.index)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                            isSelected 
                              ? "bg-primary text-primary-foreground border-primary" 
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {day.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4 flex justify-end gap-2">
                {editingScheduleId && (
                  <Button variant="outline" onClick={handleStartAddSchedule}>
                    Cancelar
                  </Button>
                )}
                <Button className="gap-2" onClick={handleSaveSchedule}>
                  {editingScheduleId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {editingScheduleId ? "Salvar Escala" : "Cadastrar Escala"}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Rules Tab */}
          <TabsContent value="rules">
            <Card>
              <CardHeader>
                <CardTitle>Regras para Marcação de Ponto</CardTitle>
                <CardDescription>
                  Configure exigências de segurança e controle durante o registro.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between space-x-4 rounded-lg border p-4">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <Label className="text-base font-semibold">Exigir Localização (GPS)</Label>
                      <p className="text-sm text-muted-foreground">
                        Solicita permissão de geolocalização ao colaborador durante a marcação.
                      </p>
                    </div>
                  </div>
                  <Switch 
                    checked={settings.requireLocation} 
                    onCheckedChange={(val) => setSettings({ ...settings, requireLocation: val })}
                  />
                </div>

                <div className="flex items-center justify-between space-x-4 rounded-lg border p-4">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-purple-100 text-purple-700 rounded-lg">
                      <Camera className="h-5 w-5" />
                    </div>
                    <div>
                      <Label className="text-base font-semibold">Exigir Foto Facial</Label>
                      <p className="text-sm text-muted-foreground">
                        Ativa a câmera para capturar foto de reconhecimento no instante do ponto.
                      </p>
                    </div>
                  </div>
                  <Switch 
                    checked={settings.requirePhoto} 
                    onCheckedChange={(val) => setSettings({ ...settings, requirePhoto: val })}
                  />
                </div>

                <div className="flex items-center justify-between space-x-4 rounded-lg border p-4">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                      <Smartphone className="h-5 w-5" />
                    </div>
                    <div>
                      <Label className="text-base font-semibold">Permitir Registro Mobile / Web</Label>
                      <p className="text-sm text-muted-foreground">
                        Permite que o colaborador bata ponto pelo navegador do celular ou computador.
                      </p>
                    </div>
                  </div>
                  <Switch 
                    checked={settings.allowMobilePunch} 
                    onCheckedChange={(val) => setSettings({ ...settings, allowMobilePunch: val })}
                  />
                </div>

                <div className="space-y-2 pt-2">
                  <Label htmlFor="tolerance">Tolerância Padrão de Atraso/Extra (Minutos)</Label>
                  <Input 
                    id="tolerance"
                    type="number"
                    value={settings.defaultToleranceMinutes}
                    onChange={(e) => setSettings({ ...settings, defaultToleranceMinutes: Number(e.target.value) })}
                    className="max-w-xs"
                  />
                  <p className="text-xs text-muted-foreground">
                    Janela de flexibilidade tolerada antes de gerar banco de horas ou atraso.
                  </p>
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4 flex justify-end">
                <Button onClick={handleSaveSettings}>
                  Salvar Regras
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notificações e Alertas</CardTitle>
                <CardDescription>
                  Configure quando o sistema deve enviar alertas por e-mail para a equipe de RH.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between space-x-4 rounded-lg border p-4">
                  <div>
                    <Label className="text-base font-semibold">Alertar sobre Atrasos Excessivos</Label>
                    <p className="text-sm text-muted-foreground">
                      Receber resumo dos colaboradores com atrasos além da tolerância.
                    </p>
                  </div>
                  <Switch 
                    checked={settings.notifyDelays} 
                    onCheckedChange={(val) => setSettings({ ...settings, notifyDelays: val })}
                  />
                </div>

                <div className="flex items-center justify-between space-x-4 rounded-lg border p-4">
                  <div>
                    <Label className="text-base font-semibold">Alertar Novas Solicitações de Ajuste</Label>
                    <p className="text-sm text-muted-foreground">
                      Enviar notificação imediata quando um funcionário solicitar alteração de ponto.
                    </p>
                  </div>
                  <Switch 
                    checked={settings.notifyAdjustments} 
                    onCheckedChange={(val) => setSettings({ ...settings, notifyAdjustments: val })}
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4 flex justify-end">
                <Button onClick={handleSaveSettings}>
                  Salvar Notificações
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* System & Data Backup Tab */}
          <TabsContent value="system">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciamento de Dados & Backup</CardTitle>
                <CardDescription>
                  Exportação de segurança, restauração e limpeza da base de dados local.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="font-semibold">Exportar Backup Completo</p>
                    <p className="text-sm text-muted-foreground">
                      Baixe um arquivo JSON contendo todos os usuários, batidas de ponto, escalas e solicitações.
                    </p>
                  </div>
                  <Button variant="outline" className="gap-2" onClick={handleExportBackup}>
                    <Database className="h-4 w-4" />
                    Baixar JSON
                  </Button>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50/50 p-4">
                  <div>
                    <p className="font-semibold text-red-900">Restaurar Configurações Padrão</p>
                    <p className="text-sm text-red-700">
                      Restaura as configurações institucionais e tolerâncias para os valores padrões do sistema.
                    </p>
                  </div>
                  <Button variant="destructive" size="sm" onClick={handleResetDefaults}>
                    Restaurar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Delete Schedule Confirmation Modal */}
      <Dialog open={!!scheduleToDelete} onOpenChange={(open) => !open && setScheduleToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir Escala de Trabalho</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir a escala &quot;{scheduleToDelete?.name}&quot;? Os colaboradores associados poderão ser reatribuídos para a escala padrão.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleToDelete(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={confirmDeleteSchedule}>Excluir Escala</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Defaults Confirmation Modal */}
      <Dialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restaurar Padrões da Empresa</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja restaurar as configurações padrão? As informações de contrato e tolerâncias serão redefinidas para o valor inicial do sistema.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResetConfirm(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={confirmResetDefaults}>Restaurar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
