import { useState } from "react";
import { useParams } from "react-router-dom";
import Button from "../Button";
import { createUnit } from "@/services/curriculum";

export default function CreateUnitDialog({
  suggestedUnitNumber = 1,
  onCreated,
}: {
  suggestedUnitNumber?: number;
  onCreated?: (newUnit: any) => void;
} = {}) {
  const { sectionId } = useParams<{ sectionId: string }>();

  const [isOpen, setIsOpen] = useState(false);
  const [unitTitle, setUnitTitle] = useState("");
  const [unitNumber, setUnitNumber] = useState(suggestedUnitNumber);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");

  const handleOpen = () => {
    setUnitNumber(suggestedUnitNumber);
    setUnitTitle("");
    setError("");
    setIsOpen(true);
  };

  const handleCreateUnit = async () => {
    if (!sectionId || !unitTitle.trim()) {
      setError("Unit title is required.");
      return;
    }

    try {
      setIsCreating(true);
      setError("");

      const created = await createUnit(sectionId, {
        title: unitTitle.trim(),
        unit_number: unitNumber >= 1 ? unitNumber : suggestedUnitNumber,
      });

      if (onCreated) {
        onCreated(created);
      }

      setIsOpen(false);
      setUnitTitle("");
    } catch (err: any) {
      console.error("Error creating unit:", err);
      setError(err?.message || "Failed to create unit");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        onClick={handleOpen}
        className="shrink-0 whitespace-nowrap cursor-pointer"
      >
        Create Unit
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-96 rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-xl font-bold">Create New Unit</h2>

            <div className="mb-4">
              <label
                htmlFor="unit-number"
                className="block text-sm font-medium text-gray-700"
              >
                Unit Number
              </label>

              <input
                id="unit-number"
                type="number"
                min={1}
                value={unitNumber}
                onChange={(e) => setUnitNumber(Number(e.target.value))}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                placeholder="Enter unit number"
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="unit-title"
                className="block text-sm font-medium text-gray-700"
              >
                Unit Title
              </label>

              <input
                id="unit-title"
                type="text"
                value={unitTitle}
                onChange={(e) => setUnitTitle(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                placeholder="Enter unit title"
              />
            </div>

            {error && (
              <p className="mb-4 text-sm text-(--danger)">{error}</p>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsOpen(false)}
                disabled={isCreating}
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={handleCreateUnit}
                disabled={!unitTitle.trim() || isCreating}
              >
                {isCreating ? "Creating..." : "Create"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
