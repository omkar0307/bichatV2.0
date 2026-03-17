export interface DatasetColumn {
  name: string;
  type: "text" | "integer" | "numeric" | "date";
}

export interface DatasetInfo {
  id: string;
  tableName: string;
  fileName: string;
  columns: DatasetColumn[];
  rowCount: number;
  sampleRows: Record<string, unknown>[];
}

export type DataRow = Record<string, any>;

export interface ChartData {
  title: string;
  rows: any[];
  xKey: string;
  yKey: string;
}

export interface KPIStats {
  totalRevenue: string;
  topCampaign: { campaign: string; value: number; metric: string } | any;
  topClicks: string; // From the provided snippet
  avgRoi: string;
  bestChannel: string;
  bestChannelRev: string;
  charts?: {
    bar?: ChartData | null;
    line?: ChartData | null;
    pie?: ChartData | null;
  };
}

export interface ChartConfig {
  type: "bar" | "line" | "pie" | "area";
  title: string;
  xKey: string;
  yKey: string;
  data: Record<string, unknown>[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  chartData?: ChartData & { type: "bar" | "line" | "pie" | "area" };
  sql?: string;
  insight?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  chartData?: ChartData & { type: "bar" | "line" | "pie" | "area" };
  sql?: string;
  insight?: string;
}
