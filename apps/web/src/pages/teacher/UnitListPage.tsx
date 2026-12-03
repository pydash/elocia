import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useGetUnits } from "@/hooks/useCurriculums";

import type { Unit } from "@/interfaces/curriculum.interface";

import Button from "@/components/Button";
import Input from "@/components/Input";
import Separator from "@/components/Separator";
import CreateUnitDialog from "@/components/teacher/CreateUnitDialog";
import EditUnitDialog from "@/components/teacher/EditUnitDialog";
import TopHeaderBar from "@/components/teacher/TopHeaderBar";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";

export default function TeacherUnitListPage() {
  const { sectionId } = useParams<{ sectionId: string }>();
  const { units, loading, error, refresh, setUnits } = useGetUnits(
    sectionId ?? "",
  );
  const [searchQuery, setSearchQuery] = useState("");

  const nextUnitNumber = useMemo(() => {
    return units.reduce((max, u) => Math.max(max, u.unit_number || 0), 0) + 1;
  }, [units]);

  const handleUnitCreated = (newUnit: Unit) => {
    if (newUnit) {
      setUnits((prev) => [...prev, newUnit]);
    }
    refresh();
  };

  const filteredUnits = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return units;
    }

    return units.filter((unit) =>
      [unit.title].some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [units, searchQuery]);

  if (loading) return <LoadingState />;

  if (error) return <ErrorState message={error} />;

  return (
    <div>
      <TopHeaderBar />

      <section className="p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h1 className="heading-2 text-(--black)">Units</h1>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Input
              className="w-full sm:w-64 lg:w-72"
              type="search"
              placeholder="Search units..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search units"
            />

            <CreateUnitDialog
              suggestedUnitNumber={nextUnitNumber}
              onCreated={handleUnitCreated}
            />
          </div>
        </div>

        <UnitContent units={units} filteredUnits={filteredUnits} onRefresh={refresh} />
      </section>
    </div>
  );
}

function UnitContent({
  units,
  filteredUnits,
  onRefresh,
}: {
  units: Unit[];
  filteredUnits: Unit[];
  onRefresh: () => void;
}) {
  if (units.length === 0) {
    return (
      <div className="mt-8 rounded-3xl border-3 border-dashed border-(--border) bg-(--gray-50) px-6 py-12 text-center">
        <h2 className="heading-3 text-(--black)">No units yet</h2>
        <p className="paragraph-2 mt-2 text-(--ghost)">
          Create a unit to start organizing this section.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {filteredUnits.map((unit) => (
        <UnitCard key={unit.id} unit={unit} onRefresh={onRefresh} />
      ))}
    </div>
  );
}

function UnitCard({ unit, onRefresh }: { unit: Unit; onRefresh: () => void }) {
  return (
    <article className="flex min-h-52 p-4 flex-col overflow-hidden rounded-2xl border border-(--border) bg-white shadow-sm transition hover:border-(--primary) hover:shadow-lg">
      <div className="flex items-start justify-between gap-3 mb-8">
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-8 w-1 shrink-0 rounded-full bg-(--primary)" />
          <div className="min-w-0">
            <span className="caption uppercase text-(--ghost)">
              Unit {unit.unit_number}
            </span>
            <h2 className="heading-3 text-(--black) truncate">{unit.title}</h2>
          </div>
        </div>
        <EditUnitDialog unit={unit} onUpdated={onRefresh} />
      </div>
      <div className="mt-auto space-y-4 pt-4">
        <Separator />
        <div>
          <Link
            to={`units/${unit.id}`}
            className="text-sm font-medium text-(--primary) hover:underline"
          >
            <Button className="w-fit whitespace-nowrap cursor-pointer">
              View Details
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}
