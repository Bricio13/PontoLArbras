"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { 
  ArrowLeft, 
  User as UserIcon, 
  KeyRound, 
  Mail, 
  Phone, 
  Briefcase, 
  Building2, 
  Calendar, 
  ShieldCheck, 
  Clock, 
  Save, 
  CheckCircle2 
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/hooks/use-auth"
import { storage } from "@/lib/storage"
import { User, CompanySettings } from "@/lib/types"

export default function EmployeeProfilePage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()

  const [email, setEmail] = React.useState('')
  const [phone, setPhone] = React.useState('')
  const [currentPassword, setCurrentPassword] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [settings, setSettings] = React.useState<CompanySettings | null>(null)

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  React.useEffect(() => {
    if (user) {
      setEmail(user.email || '')
      setPhone(user.phone || '')
      setSettings(storage.getSettings())
    }
  }, [user])

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    const updatedUser: User = {
      ...user,
      email,
      phone
    }

    storage.saveUser(updatedUser)
    storage.setCurrentUser(updatedUser)
    toast.success("Perfil atualizado com sucesso!")
  }

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    if (newPassword.length < 4) {
      toast.error("A nova senha deve ter pelo menos 4 caracteres")
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error("As senhas não coincidem")
      return
    }

    const updatedUser: User = {
      ...user,
      password: newPassword
    }

    storage.saveUser(updatedUser)
    storage.setCurrentUser(updatedUser)
    setNewPassword('')
    setConfirmPassword('')
    setCurrentPassword('')
    toast.success("Senha alterada com sucesso!")
  }

  if (authLoading || !user) return null

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b bg-white px-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Meu Perfil e Configurações</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-8 space-y-8">
        {/* Profile Card Summary */}
        <Card>
          <CardContent className="flex flex-col sm:flex-row items-center gap-6 p-6">
            <div className="h-20 w-20 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-2xl border-2 border-primary/20">
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="text-center sm:text-left space-y-1">
              <h2 className="text-2xl font-bold text-slate-900">{user.name}</h2>
              <p className="text-sm text-muted-foreground flex items-center justify-center sm:justify-start gap-2">
                <Briefcase className="h-4 w-4" /> {user.position || 'Colaborador'} • {user.department || 'Geral'}
              </p>
              <p className="text-xs text-slate-500 font-mono">
                Matrícula: {user.registrationNumber || '---'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Edit Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Informações de Contato</CardTitle>
            <CardDescription>Mantenha seus dados de contato sempre atualizados</CardDescription>
          </CardHeader>
          <form onSubmit={handleUpdateProfile}>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone / WhatsApp</Label>
                <Input 
                  id="phone" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                />
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
              <Button type="submit" className="gap-2">
                <Save className="h-4 w-4" />
                Salvar Dados
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Change Password */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" />
              Alterar Senha de Acesso
            </CardTitle>
            <CardDescription>Defina uma nova senha para acessar sua conta</CardDescription>
          </CardHeader>
          <form onSubmit={handleChangePassword}>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="newPassword">Nova Senha</Label>
                <Input 
                  id="newPassword" 
                  type="password" 
                  placeholder="Mínimo 4 caracteres"
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                <Input 
                  id="confirmPassword" 
                  type="password" 
                  placeholder="Repita a nova senha"
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                />
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
              <Button type="submit" variant="outline" className="gap-2">
                <KeyRound className="h-4 w-4" />
                Atualizar Senha
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Company & Work Rules Overview */}
        {settings && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600" />
                Regras de Registro da Empresa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Empresa:</span>
                <span className="font-medium">{settings.companyName}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Exigência de Localização (GPS):</span>
                <span className="font-medium text-green-600">{settings.requireLocation ? 'Ativado' : 'Desativado'}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Tolerância de Horário:</span>
                <span className="font-medium">{settings.defaultToleranceMinutes} minutos</span>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
