import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import FilterBar from "@/components/FilterBar";
import CertificationsTable from "@/components/CertificationsTable";

const Index = () => {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="ml-[200px] flex min-h-0 flex-1 flex-col overflow-hidden">
        <Header />
        <FilterBar />
        <div className="flex-1 overflow-auto p-5">
          <CertificationsTable />
        </div>
      </main>
    </div>
  );
};

export default Index;
