import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import {
  Home,
  TrendingUp,
  MessageSquare,
  Wrench,
  DollarSign,
  Calendar,
  Zap,
  Filter,
  Search,
  ArrowUpDown,
  ChevronDown,
  Lightbulb,
  Users,
  Bell,
  Clock,
  CheckCircle2,
  Circle,
  PlayCircle,
  FileDown,
  Building2,
  Star,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type Priority = "high" | "medium" | "low";
type ProjectStatus = "not-started" | "planning" | "in-progress" | "completed";
type SortKey = "roi" | "cost" | "timeframe" | "priority";

type Project = {
  id: string;
  title: string;
  description: string;
  roi: number;
  cost: string;
  minCost: number;
  maxCost: number;
  weeks: number;
  timeframe: string;
  priority: Priority;
  status: ProjectStatus;
  aiTip: string;
  contractor?: {
    name: string;
    rating: number;
  };
};

type Property = {
  id: string;
  name: string;
  address: string;
};

const PROPERTIES: Property[] = [
  { id: "1", name: "Main Residence", address: "123 Oak Street" },
  { id: "2", name: "Rental Property", address: "456 Maple Avenue" },
  { id: "3", name: "Beach House", address: "789 Coastal Drive" },
];

const INITIAL_PROJECTS: Project[] = [
  {
    id: "1",
    title: "Kitchen Remodel",
    description:
      "Modern kitchen upgrade with new cabinets, countertops, and appliances",
    roi: 78,
    cost: "$25,000 - $35,000",
    minCost: 25000,
    maxCost: 35000,
    weeks: 10,
    timeframe: "8–12 weeks",
    priority: "high",
    status: "planning",
    aiTip:
      "Consider quartz countertops - they offer 15% better ROI than granite in current market.",
    contractor: { name: "Elite Kitchen Solutions", rating: 4.9 },
  },
  {
    id: "2",
    title: "Bathroom Renovation",
    description: "Full bathroom refresh with new fixtures and tile work",
    roi: 65,
    cost: "$15,000 - $20,000",
    minCost: 15000,
    maxCost: 20000,
    weeks: 5,
    timeframe: "4–6 weeks",
    priority: "medium",
    status: "not-started",
    aiTip:
      "Walk-in showers are trending - buyers prefer them over tubs by 3:1.",
    contractor: { name: "Bathroom Experts Inc", rating: 4.8 },
  },
  {
    id: "3",
    title: "Energy-Efficient Windows",
    description: "Replace old windows with energy-efficient double-pane models",
    roi: 72,
    cost: "$8,000 - $12,000",
    minCost: 8000,
    maxCost: 12000,
    weeks: 3,
    timeframe: "2–3 weeks",
    priority: "medium",
    status: "in-progress",
    aiTip:
      "Energy Star certified windows can reduce heating costs by up to 25%.",
    contractor: { name: "Green Window Co", rating: 4.7 },
  },
  {
    id: "4",
    title: "Landscaping Upgrade",
    description: "Enhanced curb appeal with professional landscaping",
    roi: 85,
    cost: "$5,000 - $8,000",
    minCost: 5000,
    maxCost: 8000,
    weeks: 3,
    timeframe: "2–4 weeks",
    priority: "low",
    status: "completed",
    aiTip:
      "Native plants reduce maintenance costs by 40% and appeal to eco-conscious buyers.",
    contractor: { name: "Landscape Design Pro", rating: 4.6 },
  },
];

const NOTIFICATIONS = [
  {
    id: 1,
    message: "Window installation scheduled for next week",
    type: "info",
  },
  {
    id: 2,
    message: "Kitchen contractor available starting Dec 15",
    type: "success",
  },
  {
    id: 3,
    message: "Budget alert: Approaching 80% of allocated funds",
    type: "warning",
  },
];

type FilterKey = "all" | "highROI" | "lowCost" | "quickWins";

const STATUS_CONFIG = {
  "not-started": {
    icon: Circle,
    color: "text-muted-foreground",
    bg: "bg-muted",
    label: "Not Started",
  },
  planning: {
    icon: Clock,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    label: "Planning",
  },
  "in-progress": {
    icon: PlayCircle,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
    label: "In Progress",
  },
  completed: {
    icon: CheckCircle2,
    color: "text-green-500",
    bg: "bg-green-500/10",
    label: "Completed",
  },
};

const PRIORITY_ORDER = { high: 1, medium: 2, low: 3 };

const Dashboard = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("roi");
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [selectedProperty, setSelectedProperty] = useState<string>("1");
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [showNotifications, setShowNotifications] = useState(false);
  const [animatedStats, setAnimatedStats] = useState({
    avgROI: 0,
    budget: 0,
    spent: 0,
  });

  // Animated counter effect
  useEffect(() => {
    const targetROI = Math.round(
      projects.reduce((sum, p) => sum + p.roi, 0) / projects.length
    );
    const targetBudget = projects.reduce((sum, p) => sum + p.maxCost, 0);
    const targetSpent = projects
      .filter((p) => p.status === "completed" || p.status === "in-progress")
      .reduce((sum, p) => sum + p.minCost, 0);

    let frame = 0;
    const totalFrames = 30;
    const interval = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      setAnimatedStats({
        avgROI: Math.round(targetROI * progress),
        budget: Math.round(targetBudget * progress),
        spent: Math.round(targetSpent * progress),
      });
      if (frame >= totalFrames) clearInterval(interval);
    }, 30);

    return () => clearInterval(interval);
  }, [projects]);

  // ---------- calculated stats ----------
  const avgROI = Math.round(
    projects.reduce((sum, p) => sum + p.roi, 0) / projects.length
  );

  const minBudget = projects.reduce((sum, p) => sum + p.minCost, 0);
  const maxBudget = projects.reduce((sum, p) => sum + p.maxCost, 0);
  const spentBudget = projects
    .filter((p) => p.status === "completed" || p.status === "in-progress")
    .reduce((sum, p) => sum + p.minCost, 0);

  const fastest = projects.reduce((a, b) => (a.weeks < b.weeks ? a : b));

  const nextBest = useMemo(
    () =>
      projects
        .filter((p) => p.status !== "completed")
        .reduce((a, b) => (a.roi > b.roi ? a : b), projects[0]),
    [projects]
  );

  // Chart data
  const roiChartData = projects.map((p) => ({
    name: p.title.split(" ")[0],
    roi: p.roi,
    fill:
      p.roi >= 75
        ? "hsl(var(--chart-1))"
        : p.roi >= 65
        ? "hsl(var(--chart-2))"
        : "hsl(var(--chart-3))",
  }));

  const budgetChartData = projects.map((p, i) => ({
    name: p.title,
    value: p.maxCost,
    fill: `hsl(var(--chart-${(i % 5) + 1}))`,
  }));

  const chartConfig = {
    roi: { label: "ROI %", color: "hsl(var(--chart-1))" },
    budget: { label: "Budget", color: "hsl(var(--chart-2))" },
  };

  // ---------- filtering & sorting ----------
  const filtered = useMemo(() => {
    let result = [...projects];

    // Search filter
    if (searchQuery) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (filter === "highROI") result = result.filter((p) => p.roi >= 75);
    if (filter === "lowCost") result = result.filter((p) => p.maxCost <= 10000);
    if (filter === "quickWins") result = result.filter((p) => p.weeks <= 4);

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "roi":
          return b.roi - a.roi;
        case "cost":
          return a.minCost - b.minCost;
        case "timeframe":
          return a.weeks - b.weeks;
        case "priority":
          return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        default:
          return 0;
      }
    });

    return result;
  }, [filter, searchQuery, sortBy, projects]);

  // Status update handler
  const updateProjectStatus = (projectId: string, newStatus: ProjectStatus) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, status: newStatus } : p))
    );
  };

  // Toggle card expansion
  const toggleCard = (id: string) => {
    setExpandedCards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  // Export to PDF
  const handleExport = () => {
    const selectedProp = PROPERTIES.find((p) => p.id === selectedProperty);
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Title
    doc.setFontSize(24);
    doc.setTextColor(41, 128, 185);
    doc.text("Niwaas Renovation Plan", pageWidth / 2, 20, { align: "center" });

    // Property Info
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Property: ${selectedProp?.name || "Main Residence"}`, 14, 35);
    doc.text(`Address: ${selectedProp?.address || "123 Oak Street"}`, 14, 42);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 49);

    // Summary Section
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text("Executive Summary", 14, 65);

    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    const summaryY = 75;
    doc.text(`• Average ROI: ${avgROI}%`, 20, summaryY);
    doc.text(
      `• Total Budget Range: $${minBudget.toLocaleString()} - $${maxBudget.toLocaleString()}`,
      20,
      summaryY + 7
    );
    doc.text(
      `• Budget Allocated: $${spentBudget.toLocaleString()} (${Math.round(
        (spentBudget / maxBudget) * 100
      )}%)`,
      20,
      summaryY + 14
    );
    doc.text(`• Total Projects: ${projects.length}`, 20, summaryY + 21);
    doc.text(
      `• Completed: ${projects.filter((p) => p.status === "completed").length}`,
      20,
      summaryY + 28
    );
    doc.text(
      `• In Progress: ${
        projects.filter((p) => p.status === "in-progress").length
      }`,
      20,
      summaryY + 35
    );

    // Projects Table
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text("Project Details", 14, 125);

    const tableData = projects.map((p) => [
      p.title,
      p.priority.charAt(0).toUpperCase() + p.priority.slice(1),
      STATUS_CONFIG[p.status].label,
      `${p.roi}%`,
      p.cost,
      p.timeframe,
      p.contractor?.name || "Not assigned",
    ]);

    autoTable(doc, {
      startY: 130,
      head: [
        [
          "Project",
          "Priority",
          "Status",
          "ROI",
          "Cost",
          "Timeline",
          "Contractor",
        ],
      ],
      body: tableData,
      theme: "striped",
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 20 },
        2: { cellWidth: 25 },
        3: { cellWidth: 15 },
        4: { cellWidth: 30 },
        5: { cellWidth: 25 },
        6: { cellWidth: 35 },
      },
    });

    // Get the final Y position after the table
    const finalY =
      (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
        .finalY || 200;

    // Recommendations Section
    if (finalY < 240) {
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text("AI Recommendations", 14, finalY + 15);

      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      let recY = finalY + 25;
      projects.slice(0, 3).forEach((p) => {
        doc.text(`• ${p.title}: ${p.aiTip}`, 20, recY, { maxWidth: 170 });
        recY += 12;
      });
    }

    // Footer
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text(
      "Generated by Niwaas - Your Smart Renovation Partner",
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );

    // Save the PDF
    doc.save(
      `niwaas-renovation-plan-${
        selectedProp?.name?.toLowerCase().replace(/\s+/g, "-") || "property"
      }.pdf`
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* NAV */}
      <nav className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center px-4 py-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Home className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold text-foreground">Niwaas</span>
            </div>
            {/* Property Selector */}
            <Select
              value={selectedProperty}
              onValueChange={setSelectedProperty}
            >
              <SelectTrigger className="w-[180px]">
                <Building2 className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Select property" />
              </SelectTrigger>
              <SelectContent>
                {PROPERTIES.map((prop) => (
                  <SelectItem key={prop.id} value={prop.id}>
                    <div className="flex flex-col">
                      <span>{prop.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {prop.address}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2 items-center">
            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-[10px] text-white flex items-center justify-center">
                  {NOTIFICATIONS.length}
                </span>
              </Button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-card border rounded-lg shadow-lg p-4 space-y-2">
                  <h4 className="font-semibold mb-2">Notifications</h4>
                  {NOTIFICATIONS.map((n) => (
                    <div
                      key={n.id}
                      className={`text-sm p-2 rounded ${
                        n.type === "warning"
                          ? "bg-yellow-500/10 text-yellow-600"
                          : n.type === "success"
                          ? "bg-green-500/10 text-green-600"
                          : "bg-blue-500/10 text-blue-600"
                      }`}
                    >
                      {n.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Button variant="ghost" onClick={() => navigate("/chat")}>
              <MessageSquare className="mr-2 h-4 w-4" />
              AI Expert
            </Button>
            <Button variant="ghost" onClick={() => navigate("/")}>
              <Home className="mr-2 h-4 w-4" />
              Home
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <FileDown className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto space-y-8 px-4 py-8">
        {/* HEADER with AI Summary */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Welcome back to Niwaas! 🏠
            </h1>
            <p className="text-muted-foreground">
              Your smart renovation dashboard for{" "}
              {PROPERTIES.find((p) => p.id === selectedProperty)?.name}
            </p>
          </div>
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-4 flex items-start gap-3">
              <Lightbulb className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium">AI Insight</p>
                <p className="text-xs text-muted-foreground">
                  Based on your projects, completing the {nextBest?.title} next
                  could increase your property value by up to $
                  {Math.round(
                    nextBest?.maxCost * (nextBest?.roi / 100)
                  ).toLocaleString()}
                  .
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* STATS with Charts */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Average ROI</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">
                {animatedStats.avgROI}%
              </p>
              <Progress value={avgROI} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-1">
                Across all projects
              </p>
            </CardContent>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Budget Tracker
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold">
                ${animatedStats.spent.toLocaleString()}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  / ${maxBudget.toLocaleString()}
                </span>
              </p>
              <Progress
                value={(spentBudget / maxBudget) * 100}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {Math.round((spentBudget / maxBudget) * 100)}% allocated
              </p>
            </CardContent>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                ROI Comparison
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[120px]">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <BarChart data={roiChartData} layout="vertical">
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={60}
                    tick={{ fontSize: 10 }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="roi" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Budget Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[120px] flex items-center justify-center">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <PieChart>
                  <Pie
                    data={budgetChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={25}
                    outerRadius={45}
                  >
                    {budgetChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* SEARCH, FILTERS & SORT */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-[200px]"
              />
            </div>
            <Filter size={16} className="text-muted-foreground" />
            <Button
              size="sm"
              variant={filter === "all" ? "default" : "outline"}
              onClick={() => setFilter("all")}
            >
              All
            </Button>
            <Button
              size="sm"
              variant={filter === "highROI" ? "default" : "outline"}
              onClick={() => setFilter("highROI")}
            >
              High ROI
            </Button>
            <Button
              size="sm"
              variant={filter === "lowCost" ? "default" : "outline"}
              onClick={() => setFilter("lowCost")}
            >
              Low Cost
            </Button>
            <Button
              size="sm"
              variant={filter === "quickWins" ? "default" : "outline"}
              onClick={() => setFilter("quickWins")}
            >
              Quick Wins
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <ArrowUpDown size={16} className="text-muted-foreground" />
            <Select
              value={sortBy}
              onValueChange={(v) => setSortBy(v as SortKey)}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="roi">Highest ROI</SelectItem>
                <SelectItem value="cost">Lowest Cost</SelectItem>
                <SelectItem value="timeframe">Quickest</SelectItem>
                <SelectItem value="priority">Priority</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* PROJECTS */}
        <div className="grid lg:grid-cols-2 gap-6">
          {filtered.map((p) => {
            const StatusIcon = STATUS_CONFIG[p.status].icon;
            const isExpanded = expandedCards.has(p.id);

            return (
              <Collapsible
                key={p.id}
                open={isExpanded}
                onOpenChange={() => toggleCard(p.id)}
              >
                <Card className="overflow-hidden">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <CardTitle>{p.title}</CardTitle>
                          <Badge className="capitalize">{p.priority}</Badge>
                        </div>
                        <CardDescription>{p.description}</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div
                                className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                                  STATUS_CONFIG[p.status].bg
                                } ${STATUS_CONFIG[p.status].color}`}
                              >
                                <StatusIcon size={12} />
                                {STATUS_CONFIG[p.status].label}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              Click to change status
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </Button>
                        </CollapsibleTrigger>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* AI Tip */}
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <Lightbulb className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <p className="text-xs text-muted-foreground">{p.aiTip}</p>
                    </div>

                    <div>
                      <div className="flex justify-between">
                        <span className="flex gap-1 items-center">
                          <TrendingUp size={16} />
                          ROI
                        </span>
                        <strong>{p.roi}%</strong>
                      </div>
                      <Progress value={p.roi} />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-1">
                        <DollarSign size={14} />
                        {p.cost}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        {p.timeframe}
                      </div>
                    </div>

                    <CollapsibleContent className="space-y-4">
                      {/* Status Update */}
                      <div className="pt-2 border-t">
                        <p className="text-sm font-medium mb-2">
                          Update Status
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {(Object.keys(STATUS_CONFIG) as ProjectStatus[]).map(
                            (status) => {
                              const Icon = STATUS_CONFIG[status].icon;
                              return (
                                <Button
                                  key={status}
                                  size="sm"
                                  variant={
                                    p.status === status ? "default" : "outline"
                                  }
                                  onClick={() =>
                                    updateProjectStatus(p.id, status)
                                  }
                                  className="text-xs"
                                >
                                  <Icon size={12} className="mr-1" />
                                  {STATUS_CONFIG[status].label}
                                </Button>
                              );
                            }
                          )}
                        </div>
                      </div>

                      {/* Contractor Quick Access */}
                      {p.contractor && (
                        <div className="pt-2 border-t">
                          <p className="text-sm font-medium mb-2 flex items-center gap-1">
                            <Users size={14} />
                            Recommended Contractor
                          </p>
                          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div>
                              <p className="font-medium text-sm">
                                {p.contractor.name}
                              </p>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Star
                                  size={12}
                                  className="text-yellow-500 fill-yellow-500"
                                />
                                {p.contractor.rating} rating
                              </div>
                            </div>
                            <Button size="sm" variant="outline">
                              Contact
                            </Button>
                          </div>
                        </div>
                      )}
                    </CollapsibleContent>

                    <div className="flex gap-2">
                      <Button className="flex-1" variant="hero">
                        <Wrench className="mr-2 h-4 w-4" />
                        Explore Project
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() =>
                          navigate(
                            `/chat?project=${encodeURIComponent(p.title)}`
                          )
                        }
                      >
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Collapsible>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No projects match your search criteria.
            </p>
            <Button
              variant="link"
              onClick={() => {
                setSearchQuery("");
                setFilter("all");
              }}
            >
              Clear filters
            </Button>
          </div>
        )}

        {/* NEXT BEST */}
        <Card className="bg-gradient-to-r from-primary/5 to-transparent border-primary/20">
          <CardHeader>
            <CardTitle className="flex gap-2">
              <Zap className="text-primary" />
              Best Next Project
            </CardTitle>
            <CardDescription>
              Highest ROI recommendation for maximum value
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-xl font-bold">{nextBest?.title}</p>
                <p className="text-sm text-muted-foreground">
                  {nextBest?.description}
                </p>
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span className="flex items-center gap-1 text-primary font-medium">
                    <TrendingUp size={14} />
                    {nextBest?.roi}% ROI
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSign size={14} />
                    {nextBest?.cost}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    {nextBest?.timeframe}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => navigate("/chat")}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Ask AI
                </Button>
                <Button variant="hero">
                  <Wrench className="mr-2 h-4 w-4" />
                  Start Project
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
