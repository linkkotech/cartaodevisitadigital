import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Eye, Edit, Share2, MoreVertical, Copy, Trash2, Loader2, Users } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { DigitalCard } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Cards() {
  const { toast } = useToast();
  const { data: cards, isLoading, error } = useQuery<DigitalCard[]>({
    queryKey: ["/api/cards"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (cardId: string) => {
      await apiRequest("DELETE", `/api/cards/${cardId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cards"] });
      toast({
        title: "Cartão excluído",
        description: "O cartão foi removido com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao excluir",
        description: "Não foi possível excluir o cartão.",
        variant: "destructive",
      });
    },
  });

  const handleCopyUrl = (url: string | null) => {
    if (!url) return;
    navigator.clipboard.writeText(`https://linkko.me/${url}`);
    toast({
      title: "URL copiada!",
      description: "A URL foi copiada para a área de transferência.",
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-80" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <Skeleton className="aspect-video w-full" />
              <CardHeader>
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <Card className="border-destructive">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-destructive">Erro ao carregar cartões. Tente novamente.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-cards">
            Meus Cartões Digitais
          </h1>
          <p className="text-muted-foreground">
            Gerencie seus cartões de visita digitais inteligentes
          </p>
        </div>
        <Button data-testid="button-create-card" size="lg">
          <Plus className="mr-2 h-4 w-4" />
          Criar Novo Cartão
        </Button>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Input
          placeholder="Buscar cartões..."
          className="md:max-w-xs"
          data-testid="input-search-cards"
        />
        <div className="flex gap-2">
          <Select defaultValue="all">
            <SelectTrigger className="w-[150px]" data-testid="select-filter-status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Ativos</SelectItem>
              <SelectItem value="inactive">Inativos</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="updated">
            <SelectTrigger className="w-[180px]" data-testid="select-sort">
              <SelectValue placeholder="Ordenar por" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updated">Mais Recentes</SelectItem>
              <SelectItem value="views">Mais Visualizados</SelectItem>
              <SelectItem value="leads">Mais Leads</SelectItem>
              <SelectItem value="name">Nome A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cards && cards.length > 0 ? (
          cards.map((card) => {
            const profileData = card.profileData as any;
            const cardName = profileData?.name || profileData?.fullName || "Sem nome";
            
            return (
              <Card key={card.id} className="overflow-hidden hover-elevate" data-testid={`card-${card.id}`}>
                <div className="aspect-video overflow-hidden bg-muted">
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
                    <span className="text-4xl font-bold text-primary/40">
                      {cardName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <CardTitle className="text-lg" data-testid={`card-title-${card.id}`}>
                        {cardName}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {profileData?.title || profileData?.position || "Cartão Digital"}
                      </CardDescription>
                    </div>
                    <Badge
                      variant={card.isActive ? "default" : "secondary"}
                      data-testid={`badge-status-${card.id}`}
                    >
                      {card.isActive ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {card.customUrl && (
                    <div className="flex items-center gap-2 text-sm">
                      <code className="flex-1 truncate rounded bg-muted px-2 py-1 font-mono text-xs" data-testid={`url-${card.id}`}>
                        linkko.me/{card.customUrl}
                      </code>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 flex-shrink-0" 
                        data-testid={`button-copy-url-${card.id}`}
                        onClick={() => handleCopyUrl(card.customUrl)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Eye className="h-3 w-3" />
                        <span>Visualizações</span>
                      </div>
                      <div className="mt-1 text-lg font-semibold" data-testid={`views-${card.id}`}>
                        {card.viewCount || 0}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="h-3 w-3" />
                        <span>Idioma</span>
                      </div>
                      <div className="mt-1 text-sm font-medium">
                        {card.language === 'pt' ? '🇧🇷' : card.language === 'en' ? '🇺🇸' : '🇪🇸'}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Atualizado {formatDistanceToNow(new Date(card.updatedAt), { addSuffix: true, locale: ptBR })}
                  </div>
                </CardContent>
                <CardFooter className="flex gap-2">
                  <Button variant="default" className="flex-1" data-testid={`button-edit-${card.id}`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Editar
                  </Button>
                  <Button variant="outline" data-testid={`button-share-${card.id}`}>
                    <Share2 className="h-4 w-4" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon" data-testid={`button-menu-${card.id}`}>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem data-testid={`menu-view-${card.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        Visualizar
                      </DropdownMenuItem>
                      <DropdownMenuItem data-testid={`menu-duplicate-${card.id}`}>
                        <Copy className="mr-2 h-4 w-4" />
                        Duplicar
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => deleteMutation.mutate(card.id)}
                        disabled={deleteMutation.isPending}
                        data-testid={`menu-delete-${card.id}`}
                      >
                        {deleteMutation.isPending ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="mr-2 h-4 w-4" />
                        )}
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardFooter>
              </Card>
            );
          })
        ) : null}
      </div>

      {cards && cards.length === 0 && (
        <Card className="border-dashed" data-testid="empty-state">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <Plus className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">
              Nenhum cartão criado ainda
            </h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Comece criando seu primeiro cartão digital inteligente
            </p>
            <Button className="mt-6" data-testid="button-create-first-card">
              <Plus className="mr-2 h-4 w-4" />
              Criar Primeiro Cartão
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
