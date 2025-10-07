import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";

type HistoryReportData = {
  PO_NO: string;
  SE_ID: string;
  MAIN_PROD_ORDER: string;
  SIZE_NO: string;
  LABEL_QTY: number;
  GRT_DEPT: string;
  LAST_USER: string;
  SCAN_DATE: string;
  SCAN_IP: string;
  ART_NO: string;
  SCAN_DETPT: string;
};

const fetchHistoryReport = async (productionOrder: string, workDay: Date | undefined): Promise<HistoryReportData[]> => {
  if (!workDay) {
    return [];
  }
  const formattedDate = format(workDay, 'yyyy/MM/dd');
  const response = await fetch(`http://10.30.0.36:3100/getDataHistoryReport?production_order=${productionOrder}&work_day=${formattedDate}`);
  if (!response.ok) {
    throw new Error('Network response was not ok while fetching history report');
  }
  const result = await response.json();
  return result.data;
};

interface HistoryReportDialogProps {
  productionOrder: string;
  workDay: Date | undefined;
}

const ITEMS_PER_PAGE = 10;

export const HistoryReportDialog: React.FC<HistoryReportDialogProps> = ({ productionOrder, workDay }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);

  const { data, isLoading, isError, error } = useQuery<HistoryReportData[], Error>({
    queryKey: ['historyReport', productionOrder, workDay],
    queryFn: () => fetchHistoryReport(productionOrder, workDay),
    enabled: isOpen && !!workDay,
  });

  // Reset current page when dialog is closed or data changes
  React.useEffect(() => {
    if (!isOpen) {
      setCurrentPage(1);
    }
  }, [isOpen]);

  const totalPages = data ? Math.ceil(data.length / ITEMS_PER_PAGE) : 0;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentData = data ? data.slice(startIndex, endIndex) : [];

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">Details</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[90%] max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>History Report for Order: {productionOrder}</DialogTitle>
          <DialogDescription>
            Detailed scan history for the selected production order.
            {data && ` Total: ${data.length} records.`}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-hidden min-h-0">
          {isLoading && (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="mr-2 h-8 w-8 animate-spin" />
              <span>Loading...</span>
            </div>
          )}
          {isError && <div className="text-destructive">Error: {error.message}</div>}
          {data && (
            <ScrollArea className="h-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>PO No</TableHead>
                    <TableHead>Art No</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Scan Date</TableHead>
                    <TableHead>Scan Dept</TableHead>
                    <TableHead>Last User</TableHead>
                    <TableHead>Scan IP</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentData.map((item, index) => (
                    <TableRow key={`${item.SE_ID}-${index}`}>
                      <TableCell>{item.PO_NO}</TableCell>
                      <TableCell>{item.ART_NO}</TableCell>
                      <TableCell>{item.SIZE_NO}</TableCell>
                      <TableCell>{item.LABEL_QTY}</TableCell>
                      <TableCell>{format(new Date(item.SCAN_DATE), "dd/MM/yyyy HH:mm:ss")}</TableCell>
                      <TableCell>{item.SCAN_DETPT}</TableCell>
                      <TableCell>{item.LAST_USER}</TableCell>
                      <TableCell>{item.SCAN_IP}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </div>
        {totalPages > 1 && (
          <div className="flex-shrink-0 pt-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => { e.preventDefault(); handlePageChange(currentPage - 1); }}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => { e.preventDefault(); handlePageChange(page); }}
                      isActive={currentPage === page}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => { e.preventDefault(); handlePageChange(currentPage + 1); }}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};