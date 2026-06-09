"use client";

import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { Tag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/format";

interface CourseEnrollButtonProps {
  price: number;
  courseId: string;
}

export const CourseEnrollButton = ({
  price,
  courseId,
}: CourseEnrollButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState<number | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const finalPrice = discount ? price * (1 - discount / 100) : price;

  const validateCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    try {
      setIsValidating(true);
      const response = await axios.post("/api/coupons/validate", {
        code: couponCode,
      });

      if (response.data.valid) {
        setDiscount(response.data.discount);
        toast.success(`Coupon applied: ${response.data.discount}% off!`);
      } else {
        toast.error(response.data.error || "Invalid coupon");
      }
    } catch (error) {
      console.log("[VALIDATE_COUPON]", error);
      toast.error("Error validating coupon");
    } finally {
      setIsValidating(false);
    }
  };

  const onClick = async () => {
    try {
      setIsLoading(true);

      const response = await axios.post(`/api/courses/${courseId}/checkout`, {
        couponCode: couponCode.trim() || undefined,
      });

      window.location.assign(response.data.url);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full md:w-auto">
      {!showCouponInput ? (
        <button
          onClick={() => setShowCouponInput(true)}
          className="text-sm text-sky-700 hover:underline flex items-center gap-1"
          disabled={isLoading}
        >
          <Tag className="h-3 w-3" />
          Do you have a coupon?
        </button>
      ) : (
        <div className="flex gap-2">
          <Input
            placeholder="Enter coupon code"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            disabled={isLoading || isValidating}
            className="w-full md:w-40"
          />
          <Button
            onClick={validateCoupon}
            disabled={isLoading || isValidating || !couponCode.trim()}
            variant="outline"
            size="sm"
          >
            Apply
          </Button>
        </div>
      )}
      {discount && (
        <div className="text-sm text-emerald-600 font-medium">
          <span className="line-through text-slate-500">{formatPrice(price)}</span>
          {" "}{formatPrice(finalPrice)}
        </div>
      )}
      <Button
        onClick={onClick}
        disabled={isLoading}
        size="sm"
        className="w-full md:w-auto"
      >
        Enroll for {formatPrice(finalPrice)}
      </Button>
    </div>
  );
};