import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Database, Play, Table as TableIcon } from "lucide-react";

export default function DatabaseBrowser() {
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [customQuery, setCustomQuery] = useState<string>("");
  const [queryResult, setQueryResult] = useState<any>(null);

  // Get all tables
  const { data: tables } = useQuery({
    queryKey: ['/api/database/tables'],
    queryFn: async () => {
      const response = await fetch('/api/database/tables');
      if (!response.ok) throw new Error('Failed to fetch tables');
      return response.json();
    },
  });

  // Get table data
  const { data: tableData, isLoading } = useQuery({
    queryKey: ['/api/database/table-data', selectedTable],
    queryFn: async () => {
      if (!selectedTable) return null;
      const response = await fetch(`/api/database/table-data?table=${selectedTable}`);
      if (!response.ok) throw new Error('Failed to fetch table data');
      return response.json();
    },
    enabled: !!selectedTable,
  });

  const runCustomQuery = async () => {
    if (!customQuery.trim()) return;
    
    try {
      const response = await fetch('/api/database/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: customQuery })
      });
      
      if (!response.ok) throw new Error('Query failed');
      const result = await response.json();
      setQueryResult(result);
    } catch (error) {
      setQueryResult({ error: error.message });
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Database className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Database Browser</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Tables List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TableIcon className="h-4 w-4" />
              Tables
            </CardTitle>
            <CardDescription>
              Click a table to browse its data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {tables?.map((table: any) => (
                <Button
                  key={table.table_name}
                  variant={selectedTable === table.table_name ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => setSelectedTable(table.table_name)}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{table.table_name}</span>
                    <Badge variant="secondary" className="ml-2">
                      {table.column_count} cols
                    </Badge>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Table Data */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>
              {selectedTable ? `Table: ${selectedTable}` : 'Select a table'}
            </CardTitle>
            {tableData && (
              <CardDescription>
                {tableData.length} records found
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {isLoading && <p>Loading...</p>}
            {tableData && tableData.length > 0 && (
              <div className="overflow-auto max-h-96">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {Object.keys(tableData[0]).map((column) => (
                        <TableHead key={column}>{column}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tableData.slice(0, 50).map((row: any, index: number) => (
                      <TableRow key={index}>
                        {Object.values(row).map((value: any, cellIndex: number) => (
                          <TableCell key={cellIndex} className="max-w-xs truncate">
                            {value?.toString() || '—'}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            {selectedTable && (!tableData || tableData.length === 0) && !isLoading && (
              <p className="text-muted-foreground">No data found in this table</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Custom Query */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="h-4 w-4" />
            SQL Query
          </CardTitle>
          <CardDescription>
            Run custom SQL queries (SELECT only for safety)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="SELECT * FROM business WHERE status = 'active';"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            rows={4}
          />
          <Button onClick={runCustomQuery} className="flex items-center gap-2">
            <Play className="h-4 w-4" />
            Run Query
          </Button>
          
          {queryResult && (
            <div className="mt-4">
              {queryResult.error ? (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded">
                  Error: {queryResult.error}
                </div>
              ) : (
                <div className="overflow-auto max-h-64 border rounded">
                  <pre className="p-4 text-sm">
                    {JSON.stringify(queryResult, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}