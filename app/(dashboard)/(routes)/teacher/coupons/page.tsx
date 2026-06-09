"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { Coupon } from "@prisma/client";
import { DataTable } from "./_components/data-table";
import { columns } from "./_components/columns";
import { CouponModal } from "@/components/modals/coupon-modal";
import { ConfirmModal } from "@/components/modals/confirm-modal";

const CouponsPage = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const fetchCoupons = async () => {
    try {
      const response = await axios.get("/api/coupons");
      setCoupons(response.data);
    } catch (error) {
      console.log("[FETCH_COUPONS]", error);
      toast.error("Error loading coupons");
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/api/coupons/${id}`);
      toast.success("Coupon deleted");
      fetchCoupons();
    } catch (error) {
      console.log("[DELETE_COUPON]", error);
      toast.error("Error deleting coupon");
    }
  };

  const handleCreateNew = () => {
    setEditingCoupon(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingCoupon(null);
  };

  const handleSuccess = () => {
    fetchCoupons();
  };

  const tableData = coupons.map((coupon) => ({
    ...coupon,
    onEdit: handleEdit,
    onDelete: handleDelete,
  }));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Coupons</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage discount coupons for your courses
          </p>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={tableData}
        onCreateNew={handleCreateNew}
      />
      <CouponModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleSuccess}
        coupon={editingCoupon}
      />
    </div>
  );
};

export default CouponsPage;
