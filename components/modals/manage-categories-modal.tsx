"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmModal } from "@/components/modals/confirm-modal";

interface Category {
  id: string;
  name: string;
}

interface ManageCategoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCategoriesChange: () => void;
}

export const ManageCategoriesModal = ({
  isOpen,
  onClose,
  onCategoriesChange,
}: ManageCategoriesModalProps) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchCategories = async () => {
    try {
      const response = await axios.get("/api/categories");
      setCategories(response.data);
    } catch (error) {
      console.log("[FETCH_CATEGORIES]", error);
      toast.error("Error loading categories");
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen]);

  const handleCreate = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      setIsLoading(true);
      await axios.post("/api/categories", { name: newCategoryName.trim() });
      toast.success("Category created");
      setNewCategoryName("");
      await fetchCategories();
      onCategoriesChange();
    } catch (error: any) {
      const message = error.response?.data || "Error creating category";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editingName.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      setIsLoading(true);
      await axios.patch(`/api/categories/${id}`, { name: editingName.trim() });
      toast.success("Category updated");
      setEditingId(null);
      setEditingName("");
      await fetchCategories();
      onCategoriesChange();
    } catch (error: any) {
      const message = error.response?.data || "Error updating category";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setIsLoading(true);
      await axios.delete(`/api/categories/${id}`);
      toast.success("Category deleted");
      await fetchCategories();
      onCategoriesChange();
    } catch (error: any) {
      const message = error.response?.data || "Error deleting category";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const startEditing = (category: Category) => {
    setEditingId(category.id);
    setEditingName(category.name);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white text-black p-0 overflow-hidden max-w-md">
        <DialogHeader className="pt-8 px-6">
          <DialogTitle className="text-2xl text-center font-bold">
            Manage Categories
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pb-6 space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="New category name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              disabled={isLoading}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleCreate();
                }
              }}
            />
            <Button
              onClick={handleCreate}
              disabled={isLoading || !newCategoryName.trim()}
              size="sm"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {categories.length === 0 ? (
              <p className="text-center text-sm text-slate-500 py-4">
                No categories yet
              </p>
            ) : (
              categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between p-3 bg-slate-100 rounded-md"
                >
                  {editingId === category.id ? (
                    <>
                      <Input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        disabled={isLoading}
                        className="flex-1 mr-2"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleUpdate(category.id);
                          } else if (e.key === "Escape") {
                            cancelEditing();
                          }
                        }}
                        autoFocus
                      />
                      <div className="flex gap-1">
                        <Button
                          onClick={() => handleUpdate(category.id)}
                          disabled={isLoading}
                          size="sm"
                          variant="success"
                        >
                          Save
                        </Button>
                        <Button
                          onClick={cancelEditing}
                          disabled={isLoading}
                          size="sm"
                          variant="outline"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="flex-1 text-sm font-medium">
                        {category.name}
                      </span>
                      <div className="flex gap-1">
                        <Button
                          onClick={() => startEditing(category)}
                          disabled={isLoading}
                          size="sm"
                          variant="ghost"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <ConfirmModal onConfirm={() => handleDelete(category.id)}>
                          <Button
                            disabled={isLoading}
                            size="sm"
                            variant="ghost"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </ConfirmModal>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
