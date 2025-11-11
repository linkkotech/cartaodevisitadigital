import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import { Calendar, Download, TrendingUp, Eye, Users, MousePointerClick, Globe } from "lucide-react";

const monthlyData = [
  { month: "Jan", views: 1240, leads: 89, conversions: 23 },
  { month: "Fev", views: 1580, leads: 112, conversions: 31 },
  { month: "Mar", views: 1920, leads: 145, conversions: 38 },
  { month: "Abr", views: 2200, leads: 167, conversions: 45 },
  { month: "Mai", views: 2540, leads: 187, conversions: 52 },
];

const deviceData = [
  { name: "Mobile", value: 65, color: "hsl(var(--chart-1))" },
  { name: "Desktop", value: 28, color: "hsl(var(--chart-2))" },
  { name: "Tablet", value: 7, color: "hsl(var(--chart-3))" },
];

const locationData = [
  { country: "Brasil", visits: 1543, percentage: 68 },
  { country: "Estados Unidos", visits: 387, percentage: 17 },
  { country: "Portugal", visits: 204, percentage: 9 },
  { country: "Espanha", visits: 136, percentage: 6 },
];

const hourlyData = [
  { hour: "00h", interactions: 12 },
  { hour: "03h", interactions: 8 },
  { hour: "06h", interactions: 15 },
  { hour: "09h", interactions: 45 },
  { hour: "12h", interactions: 68 },
  { hour: "15h", interactions: 72 },
  { hour: "18h", interactions: 58 },
  { hour: "21h", interactions: 32 },
];

export default function Analytics() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-foreground" data-testid="heading-analytics">
            Analytics Avançado
          </h1>
          <p className="text-muted-foreground">
            Análise detalhada do desempenho dos seus cartões digitais
          </p>
        </div>
        <div className="flex gap-2">
          <Select defaultValue="30days">
            <SelectTrigger className="w-[180px]" data-testid="select-date-range">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Últimos 7 dias</SelectItem>
              <SelectItem value="30days">Últimos 30 dias</SelectItem>
              <SelectItem value="90days">Últimos 90 dias</SelectItem>
              <SelectItem value="year">Último ano</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="button-export-report">
            <Download className="mr-2 h-4 w-4" />
            Exportar Relatório
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="metric-total-views">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Visualizações</CardTitle>
            <Eye className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">9,480</div>
            <div className="flex items-center gap-1 text-xs text-chart-2">
              <TrendingUp className="h-3 w-3" />
              <span>+18.2%</span>
              <span className="text-muted-foreground">vs. período anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-unique-visitors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visitantes Únicos</CardTitle>
            <Users className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5,742</div>
            <div className="flex items-center gap-1 text-xs text-chart-2">
              <TrendingUp className="h-3 w-3" />
              <span>+12.5%</span>
              <span className="text-muted-foreground">vs. período anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-click-rate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Cliques</CardTitle>
            <MousePointerClick className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24.7%</div>
            <div className="flex items-center gap-1 text-xs text-chart-2">
              <TrendingUp className="h-3 w-3" />
              <span>+3.1%</span>
              <span className="text-muted-foreground">vs. período anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="metric-avg-time">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio</CardTitle>
            <Globe className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2m 34s</div>
            <div className="flex items-center gap-1 text-xs text-chart-2">
              <TrendingUp className="h-3 w-3" />
              <span>+8.5%</span>
              <span className="text-muted-foreground">vs. período anterior</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card data-testid="chart-performance-trend">
          <CardHeader>
            <CardTitle>Tendência de Performance</CardTitle>
            <CardDescription>
              Visualizações, leads e conversões ao longo do tempo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="month"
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
                <Legend />
                <Line
                  type="monotone"
                  dataKey="views"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  name="Visualizações"
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="leads"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={2}
                  name="Leads"
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="conversions"
                  stroke="hsl(var(--chart-3))"
                  strokeWidth={2}
                  name="Conversões"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card data-testid="chart-device-breakdown">
          <CardHeader>
            <CardTitle>Dispositivos</CardTitle>
            <CardDescription>
              Distribuição de acessos por tipo de dispositivo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <ResponsiveContainer width="50%" height={300}>
                <PieChart>
                  <Pie
                    data={deviceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {deviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {deviceData.map((device, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: device.color }}
                    />
                    <div>
                      <div className="text-sm font-medium">{device.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {device.value}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card data-testid="chart-hourly-activity">
          <CardHeader>
            <CardTitle>Atividade por Hora</CardTitle>
            <CardDescription>
              Padrão de interações ao longo do dia
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="hour"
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
                <Bar
                  dataKey="interactions"
                  fill="hsl(var(--chart-1))"
                  radius={[4, 4, 0, 0]}
                  name="Interações"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card data-testid="table-location-stats">
          <CardHeader>
            <CardTitle>Localização dos Visitantes</CardTitle>
            <CardDescription>
              Top países por número de visitas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {locationData.map((location, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{location.country}</span>
                    <span className="text-muted-foreground">
                      {location.visits} visitas
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-chart-1 transition-all"
                      style={{ width: `${location.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
