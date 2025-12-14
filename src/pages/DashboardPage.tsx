export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-sm font-medium text-muted-foreground">
            Total Riders
          </h3>
          <p className="text-3xl font-bold mt-2">188</p>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-sm font-medium text-muted-foreground">
            Active Riders
          </h3>
          <p className="text-3xl font-bold mt-2">156</p>
        </div>
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="text-sm font-medium text-muted-foreground">Pending</h3>
          <p className="text-3xl font-bold mt-2">32</p>
        </div>
      </div>
    </div>
  )
}
