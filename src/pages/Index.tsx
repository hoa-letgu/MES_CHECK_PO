import ProductionOrderTable from "@/components/ProductionOrderTable";
import { MadeWithDyad } from "@/components/made-with-dyad";

const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main>
        <ProductionOrderTable />
      </main>
      <div className="fixed bottom-0 w-full">
        
      </div>
    </div>
  );
};

export default Index;