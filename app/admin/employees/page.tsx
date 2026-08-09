"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { 
  Users, 
  Search,
  Plus,
  Filter,
  Download,
  MoreVertical,
  ArrowLeft,
  Mail,
  Phone,
  Briefcase,
  Building2,
  Calendar,
  Edit,
  Trash2,
  UserX
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/hooks/use-auth"
import { storage } from "@/lib/storage"
import { User } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { exportToPDF } from "@/lib/export-utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export default function EmployeesPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [users, setUsers] = React.useState<User[]>([])
  const [searchTerm, setSearchTerm] = React.useState("")
  const [deleteId, setDeleteId] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  React.useEffect(() => {
    if (user) {
      setUsers(storage.getUsers())
    }
  }, [user])

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = () => {
    if (deleteId) {
      storage.deleteUser(deleteId)
      setUsers(users.filter(u => u.id !== deleteId))
      setDeleteId(null)
      toast.success("Funcionário removido com sucesso")
    }
  }

  const handleExport = () => {
    const columns = ['Mátricula', 'Nome', 'Cargo', 'Setor', 'Email', 'Telefone', 'Status'];
    const rows = filteredUsers.map(u => [
      u.registrationNumber,
      u.name,
      u.position,
      u.department,
      u.email,
      u.phone,
      u.status === 'active' ? 'Ativo' : 'Inativo'
    ]);
    exportToPDF('Relatório de Funcionários - PontoPro', columns, rows, 'lista_funcionarios');
  }

  if (authLoading || !user) return null

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex h-16 items-center justify-between border-b bg-white px-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Gestão de Funcionários</h1>
        </div>
        <Button size="sm" className="gap-2" onClick={() => router.push('/admin/employees/new')}>
          <Plus className="h-4 w-4" />
          Novo Funcionário
        </Button>
      </header>

      <main className="p-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
            <CardTitle className="text-xl font-bold">Base de Colaboradores</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar por nome, email ou matrícula..." 
                  className="w-[300px] pl-8" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleExport}>
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredUsers.map((u) => (
                <Card key={u.id} className="overflow-hidden border-slate-200 transition-all hover:border-primary/50 hover:shadow-md">
                  <div className="h-2 bg-primary/10" />
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
                          {u.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <h3 className="font-bold">{u.name}</h3>
                          <Badge variant={u.status === 'active' ? 'default' : 'secondary'} className={cn("mt-1", u.status === 'active' ? "bg-green-100 text-green-700 hover:bg-green-100" : "")}>
                            {u.status === 'active' ? 'Ativo' : 'Inativo'}
                          </Badge>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Ações</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => router.push(`/admin/employees/edit/${u.id}`)}>
                            <Edit className="mr-2 h-4 w-4" /> Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => setDeleteId(u.id)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="mt-6 space-y-3 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Briefcase className="h-4 w-4" />
                        <span>{u.position} • {u.department}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{u.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{u.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Admissão: {format(new Date(u.admissionDate), 'dd/MM/yyyy')}</span>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t pt-4">
                      <div className="text-xs text-muted-foreground">
                        Matrícula: <span className="font-mono font-medium text-foreground">{u.registrationNumber}</span>
                      </div>
                      <Button variant="link" size="sm" className="h-auto p-0 text-primary">Ver histórico</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredUsers.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="rounded-full bg-slate-100 p-6">
                  <UserX className="h-12 w-12 text-slate-400" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">Nenhum funcionário encontrado</h3>
                <p className="text-muted-foreground">Tente ajustar sua busca ou cadastrar um novo colaborador.</p>
                <Button className="mt-6" onClick={() => router.push('/admin/employees/new')}>
                  Cadastrar Funcionário
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja remover este funcionário? Esta ação não pode ser desfeita e todos os registros de ponto associados serão perdidos.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete}>Excluir Funcionário</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
