import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Users, TrendingUp, CreditCard, ArrowUp, ArrowDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import type { DigitalCard, Lead } from "@shared/schema";

const weeklyData = [
  { day: "Seg", views: 420, leads: 28 },
  { day: "Ter", views: 380, leads: 24 },
  { day: "Qua", views: 520, leads: 35 },
  { day: "Qui", views: 480, leads: 31 },
  { day: "Sex", views: 610, leads: 42 },
  { day: "Sáb", views: 290, leads: 19 },
  { day: "Dom", views: 240, leads: 15 },
];

const topCards = [
  { name: "João Silva - CEO", views: 543, leads: 42, conversion: 7.7 },
  { name: "Maria Santos - Gerente", views: 412, leads: 35, conversion: 8.5 },
  { name: "Pedro Costa - Vendedor", views: 389, leads: 28, conversion: 7.2 },
  { name: "Ana Oliveira - Marketing", views: 298, leads: 24, conversion: 8.1 },
];

const recentActivity = [
  {
    type: "lead",
    message: "Novo lead capturado - Carlos Mendes",
    time: "2 minutos atrás",
    card: "João Silva - CEO",
  },
  {
    type: "view",
    message: "Cartão visualizado 15 vezes",
    time: "1 hora atrás",
    card: "Maria Santos - Gerente",
  },
  {
    type: "conversion",
    message: "Lead qualificado com score 85",
    time: "3 horas atrás",
    card: "Pedro Costa - Vendedor",
  },
  {
    type: "card",
    message: "Novo cartão digital criado",
    time: "5 horas atrás",
    card: "Ana Oliveira - Marketing",
  },
];

export default function Dashboard() {
  const { data: cards, isLoading: cardsLoading } = useQuery<DigitalCard[]>({
    queryKey: ["/api/cards"],
  });
  
  const { data: leads, isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const isLoading = cardsLoading || leadsLoading;

  const stats = {
    totalViews: cards?.reduce((sum, card) => sum + (card.viewCount || 0), 0) || 0,
    totalLeads: leads?.length || 0,
    conversionRate: cards && cards.length > 0 && leads && leads.length > 0
      ? ((leads.length / cards.reduce((sum, c) => sum + (c.viewCount || 0), 0)) * 100).toFixed(1)
      : "0.0",
    activeCards: cards?.filter(c => c.isActive).length || 0,
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-16 w-full" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const statsData = [
    {
      title: "Visualizações",
      value: stats.totalViews.toLocaleString('pt-BR'),
      change: "+0%",
      trend: "up" as const,
      icon: Eye,
      color: "text-chart-1",
    },
    {
      title: "Leads Capturados",
      value: stats.totalLeads.toString(),
      change: "+0%",
      trend: "up" as const,
      icon: Users,
      color: "text-chart-2",
    },
    {
      title: "Taxa de Conversão",
      value: `${stats.conversionRate}%`,
      change: "+0%",
      trend: "up" as const,
      icon: TrendingUp,
      color: "text-chart-3",
    },
    {
      title: "Cartões Ativos",
      value: stats.activeCards.toString(),
      change: "+0",
      trend: "up" as const,
      icon: CreditCard,
      color: "text-chart-4",
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-foreground" data-testid="heading-dashboard">
          Insights
        </h1>
        <p className="text-muted-foreground">
          Visão geral do desempenho dos seus cartões digitais
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsData.map((stat) => (
          <Card key={stat.title} data-testid={`stat-card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid={`stat-value-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                {stat.value}
              </div>
              <div className="flex items-center gap-1 text-xs">
                {stat.trend === "up" ? (
                  <ArrowUp className="h-3 w-3 text-chart-2" />
                ) : (
                  <ArrowDown className="h-3 w-3 text-destructive" />
                )}
                <span
                  className={
                    stat.trend === "up" ? "text-chart-2" : "text-destructive"
                  }
                >
                  {stat.change}
                </span>
                <span className="text-muted-foreground">vs. semana passada</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card data-testid="card-performance-chart">
          <CardHeader>
            <CardTitle>Performance Semanal</CardTitle>
            <CardDescription>
              Visualizações e leads capturados nos últimos 7 dias
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="day"
                  className="text-xs"
                  stroke="hsl(var(--muted-foreground))"
                />
                <YAxis
                  className="text-xs"
                  stroke="hsl(var(--muted-foreground))"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  stroke="hsl(var(--chart-1))"
                  fillOpacity={1}
                  fill="url(#colorViews)"
                  name="Visualizações"
                />
                <Area
                  type="monotone"
                  dataKey="leads"
                  stroke="hsl(var(--chart-2))"
                  fillOpacity={1}
                  fill="url(#colorLeads)"
                  name="Leads"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card data-testid="card-top-cards">
          <CardHeader>
            <CardTitle>Top Cartões</CardTitle>
            <CardDescription>
              Cartões com melhor desempenho este mês
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topCards} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" className="text-xs" stroke="hsl(var(--muted-foreground))" />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={150}
                  className="text-xs"
                  stroke="hsl(var(--muted-foreground))"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                  }}
                />
                <Bar
                  dataKey="leads"
                  fill="hsl(var(--chart-2))"
                  radius={[0, 4, 4, 0]}
                  name="Leads"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2" data-testid="card-recent-activity">
          <CardHeader>
            <CardTitle>Atividade Recente</CardTitle>
            <CardDescription>
              Últimas interações com seus cartões digitais
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 rounded-lg border p-3 hover-elevate"
                  data-testid={`activity-${index}`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    {activity.type === "lead" && <Users className="h-5 w-5 text-chart-2" />}
                    {activity.type === "view" && <Eye className="h-5 w-5 text-chart-1" />}
                    {activity.type === "conversion" && <TrendingUp className="h-5 w-5 text-chart-3" />}
                    {activity.type === "card" && <CreditCard className="h-5 w-5 text-chart-4" />}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">{activity.message}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {activity.card}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {activity.time}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
            <CardDescription>
              Acesso direto às funcionalidades principais
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button className="w-full justify-start" variant="default" data-testid="button-create-card">
              <CreditCard className="mr-2 h-4 w-4" />
              Criar Novo Cartão
            </Button>
            <Button className="w-full justify-start" variant="outline" data-testid="button-view-leads">
              <Users className="mr-2 h-4 w-4" />
              Ver Meus Leads
            </Button>
            <Button className="w-full justify-start" variant="outline" data-testid="button-view-analytics">
              <TrendingUp className="mr-2 h-4 w-4" />
              Analytics Completo
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
