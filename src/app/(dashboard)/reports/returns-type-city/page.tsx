import { TypeCityReturnsClient } from "./report-client";

export default function ReturnsTypeCityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">
          Returns Type/City
        </h1>
        <p className="text-sm text-muted-foreground">
          Return analysis by type and city — MTD
        </p>
      </div>
      <TypeCityReturnsClient />
    </div>
  );
}
