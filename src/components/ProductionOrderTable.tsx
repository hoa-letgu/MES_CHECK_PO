import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { DataFilters } from './DataFilters';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { HistoryReportDialog } from './HistoryReportDialog';

// Định nghĩa kiểu dữ liệu cho mỗi dòng
type ProductionData = {
  PO: string;
  ART: string;
  SO: string;
  SIZE_NO: string;
  FINISH_QTY: number;
  MAIN_PROD_ORDER: string;
  PRODUCTION_ORDER: string;
};

// Hàm để lấy dữ liệu từ API thực
const fetchProductionData = async (dept: string, workDay: Date | undefined): Promise<ProductionData[]> => {
  if (!workDay) {
    return [];
  }
  
  const formattedDate = format(workDay, 'yyyy/MM/dd');
  
  const response = await fetch(`http://10.30.0.36:3100/getDataCompareQuantities?dept=${dept}&work_day=${formattedDate}`);
  
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  
  const result = await response.json();
  return result.data;
};

// Logic nhóm dữ liệu 2 cấp: PO -> SIZE_NO
const groupData = (data: ProductionData[]) => {
  return data.reduce((acc, item) => {
    const poKey = item.PO;
    const sizeKey = item.SIZE_NO;

    if (!acc[poKey]) {
      acc[poKey] = {};
    }
    if (!acc[poKey][sizeKey]) {
      acc[poKey][sizeKey] = [];
    }
    acc[poKey][sizeKey].push(item);
    return acc;
  }, {} as Record<string, Record<string, ProductionData[]>>);
};

// Hàm pomocnicze để gán màu dựa trên một chuỗi
const colorClasses = [
  "text-slate-500", "text-gray-500", "text-zinc-500", "text-neutral-500",
  "text-stone-500", "text-red-500", "text-orange-500", "text-amber-500",
  "text-yellow-500", "text-lime-500", "text-green-500", "text-emerald-500",
  "text-teal-500", "text-cyan-500", "text-sky-500", "text-blue-500",
  "text-indigo-500", "text-violet-500", "text-purple-500", "text-fuchsia-500",
  "text-pink-500", "text-rose-500", "text-red-700", "text-orange-700",
  "text-amber-700", "text-yellow-700", "text-lime-700", "text-green-700",
  "text-emerald-700", "text-teal-700", "text-cyan-700", "text-sky-700",
  "text-blue-700", "text-indigo-700", "text-violet-700",
];

const stringToHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
};

const getColorClass = (str: string) => {
  const hash = stringToHash(str);
  return colorClasses[hash % colorClasses.length];
};

const ProductionOrderTable = () => {
    const [dept, setDept] = useState(() => {
      return localStorage.getItem('selectedDept') || '4001APL01';
    });
    
    const [workDay, setWorkDay] = useState<Date | undefined>(() => {
      const savedDate = localStorage.getItem('selectedWorkDay');
      return savedDate ? new Date(savedDate) : new Date(); // Mặc định là ngày hiện tại
    });

    // Lưu department vào localStorage
    useEffect(() => {
      localStorage.setItem('selectedDept', dept);
    }, [dept]);

    // Lưu workDay vào localStorage
    useEffect(() => {
      if (workDay) {
        localStorage.setItem('selectedWorkDay', workDay.toISOString());
      } else {
        localStorage.removeItem('selectedWorkDay');
      }
    }, [workDay]);

    // Tự động reset workDay sau 60 phút
    useEffect(() => {
      const sixtyMinutes = 60 * 60 * 1000;
      const intervalId = setInterval(() => {
        localStorage.removeItem('selectedWorkDay');
        setWorkDay(new Date());
      }, sixtyMinutes);

      return () => clearInterval(intervalId); // Dọn dẹp interval khi component unmount
    }, []);

    const { data, isLoading, isError, error, refetch, isRefetching } = useQuery<ProductionData[], Error>({
        queryKey: ['productionData', dept, workDay],
        queryFn: () => fetchProductionData(dept, workDay),
        enabled: !!workDay,
    });

    const totalAllQty = data ? data.reduce((sum, item) => sum + item.FINISH_QTY, 0) : 0;

    if (isLoading) {
        return (
            <div className="container mx-auto py-10">
                <div className="flex justify-between items-center mb-4">
                  <h1 className="text-2xl font-bold">Production Orders</h1>
                  <Button disabled>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </Button>
                </div>
                <DataFilters 
                  dept={dept}
                  setDept={setDept}
                  workDay={workDay}
                  setWorkDay={setWorkDay}
                />
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
            </div>
        );
    }

    const groupedData = data ? groupData(data) : {};

    return (
        <div className="container mx-auto py-10">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-baseline gap-3">
                <h1 className="text-2xl font-bold">Production Orders</h1>
                {data && data.length > 0 && (
                  <span className="text-lg font-medium text-muted-foreground">
                    Total Qty: {totalAllQty}
                  </span>
                )}
              </div>
              <Button onClick={() => refetch()} disabled={isRefetching}>
                {isRefetching ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Refreshing...
                  </>
                ) : (
                  "Refresh"
                )}
              </Button>
            </div>
            <DataFilters 
              dept={dept}
              setDept={setDept}
              workDay={workDay}
              setWorkDay={setWorkDay}
            />

            {isError && (
              <div className="container mx-auto py-10 text-destructive">Error fetching data: {error.message}</div>
            )}

            {!isError && (
              <>
                {data && Object.keys(groupedData).length === 0 ? (
                  <div className="text-center py-10 border rounded-lg">No data available for the selected filters.</div>
                ) : (
                  <Accordion type="single" collapsible className="w-full">
                    {Object.entries(groupedData).map(([po, sizes]) => {
                      const totalPoQty = Object.values(sizes)
                        .flat()
                        .reduce((sum, item) => sum + item.FINISH_QTY, 0);

                      return (
                        <AccordionItem value={po} key={po}>
                          <AccordionTrigger className="text-lg font-semibold">
                            <div className="flex justify-between w-full pr-4">
                              <span>PO: {po}</span>
                              <span>Qty PO: {totalPoQty}</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <Accordion type="multiple" className="w-full pl-4 space-y-2">
                              {Object.entries(sizes).map(([size, items]) => {
                                const totalSizeQty = items.reduce((sum, item) => sum + item.FINISH_QTY, 0);
                                return (
                                  <AccordionItem value={`${po}-${size}`} key={`${po}-${size}`} className="border border-yellow-500 rounded-md">
                                    <AccordionTrigger className="text-md font-medium px-4 hover:no-underline">
                                      <div className="flex justify-between w-full pr-4">
                                        <span>Size: {size}</span>
                                        <span>Qty: {totalSizeQty}</span>
                                      </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="px-4 pb-4">
                                      <div className="rounded-md border">
                                        <Table>
                                          <TableHeader>
                                            <TableRow>
                                              <TableHead>ART</TableHead>
                                              <TableHead>SO</TableHead>
                                              <TableHead>Finish Qty</TableHead>
                                              <TableHead>Main Prod Order</TableHead>
                                              <TableHead>Production Order</TableHead>
                                              <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {items.map((item, index) => {
                                              const colorClass = getColorClass(item.PRODUCTION_ORDER);
                                              return (
                                                <TableRow key={`${item.PRODUCTION_ORDER}-${index}`}>
                                                  <TableCell className={colorClass}>{item.ART}</TableCell>
                                                  <TableCell className={colorClass}>{item.SO}</TableCell>
                                                  <TableCell className={cn("text-right", colorClass)}>{item.FINISH_QTY}</TableCell>
                                                  <TableCell className={colorClass}>{item.MAIN_PROD_ORDER}</TableCell>
                                                  <TableCell className={colorClass}>{item.PRODUCTION_ORDER}</TableCell>
                                                  <TableCell className="text-right">
                                                    <HistoryReportDialog productionOrder={item.PRODUCTION_ORDER} workDay={workDay} />
                                                  </TableCell>
                                                </TableRow>
                                              );
                                            })}
                                          </TableBody>
                                        </Table>
                                      </div>
                                    </AccordionContent>
                                  </AccordionItem>
                                );
                              })}
                            </Accordion>
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                )}
              </>
            )}
        </div>
    );
};

export default ProductionOrderTable;