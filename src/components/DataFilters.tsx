import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/DatePicker";
import { Label } from "@/components/ui/label";

// Định nghĩa kiểu cho đối tượng phòng ban từ API
type Department = {
  DEPARTMENT_CODE: string;
};

// Hàm để lấy danh sách phòng ban từ API
const fetchDepartments = async (): Promise<Department[]> => {
  const response = await fetch('http://10.30.0.36:3100/getDataDept');
  if (!response.ok) {
    throw new Error('Network response was not ok while fetching departments');
  }
  const result = await response.json();
  // Giả sử API trả về một đối tượng có thuộc tính 'data' chứa mảng
  return result.data;
};

interface DataFiltersProps {
  dept: string;
  setDept: (dept: string) => void;
  workDay: Date | undefined;
  setWorkDay: (date: Date | undefined) => void;
}

export const DataFilters: React.FC<DataFiltersProps> = ({
  dept,
  setDept,
  workDay,
  setWorkDay,
}) => {
  const { data: departments, isLoading, isError } = useQuery<Department[], Error>({
    queryKey: ['departments'],
    queryFn: fetchDepartments,
  });

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6 p-4 border rounded-lg bg-card">
      <div className="flex flex-col gap-2 w-full sm:w-auto">
        <Label htmlFor="dept-select" className="text-left">Department</Label>
        <Select value={dept} onValueChange={setDept} disabled={isLoading || isError}>
          <SelectTrigger id="dept-select" className="w-full sm:w-[180px]">
            <SelectValue placeholder={
              isLoading ? "Loading..." : isError ? "Error" : "Select Department"
            } />
          </SelectTrigger>
          <SelectContent>
            {departments?.map((d) => (
              <SelectItem key={d.DEPARTMENT_CODE} value={d.DEPARTMENT_CODE}>
                {d.DEPARTMENT_CODE}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2 w-full sm:w-auto">
        <Label className="text-left">Work Day</Label>
        <DatePicker date={workDay} setDate={setWorkDay} />
      </div>
    </div>
  );
};