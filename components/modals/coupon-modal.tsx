"use client";

import axios from "axios";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { format } from "date-fns";
import toast from "react-hot-toast";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Coupon } from "@prisma/client";

const formSchema = z.object({
  code: z.string().min(1, { message: "Code is required" }),
  discount: z.coerce.number().min(1).max(100),
  expiresAt: z.string().optional(),
  maxUses: z.coerce.number().optional(),
  isActive: z.boolean().default(true),
});

interface CouponModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  coupon?: Coupon | null;
}

export const CouponModal = ({
  isOpen,
  onClose,
  onSuccess,
  coupon,
}: CouponModalProps) => {
  const isEditing = !!coupon;

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: "",
      discount: 10,
      expiresAt: "",
      maxUses: undefined as number | undefined,
      isActive: true,
    },
  });

  useEffect(() => {
    if (coupon) {
      form.reset({
        code: coupon.code,
        discount: coupon.discount,
        // datetime-local expects local time "yyyy-MM-ddTHH:mm"
        expiresAt: coupon.expiresAt
          ? format(new Date(coupon.expiresAt), "yyyy-MM-dd'T'HH:mm")
          : "",
        maxUses: coupon.maxUses || undefined,
        isActive: coupon.isActive,
      });
    } else {
      form.reset({
        code: "",
        discount: 10,
        expiresAt: "",
        maxUses: undefined,
        isActive: true,
      });
    }
  }, [coupon, form]);

  const isLoading = form.formState.isSubmitting;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const data = {
        code: values.code,
        discount: values.discount,
        // Convert the admin's local date+time to an exact instant (UTC ISO)
        expiresAt: values.expiresAt ? new Date(values.expiresAt).toISOString() : null,
        maxUses: values.maxUses || null,
        isActive: values.isActive,
      };

      if (isEditing) {
        await axios.patch(`/api/coupons/${coupon.id}`, data);
        toast.success("Coupon updated");
      } else {
        await axios.post("/api/coupons", data);
        toast.success("Coupon created");
      }

      form.reset();
      onSuccess();
      onClose();
    } catch (error: any) {
      const message = error.response?.data || "Something went wrong";
      toast.error(message);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-white text-black p-0 overflow-hidden">
        <DialogHeader className="pt-8 px-6">
          <DialogTitle className="text-2xl text-center font-bold">
            {isEditing ? "Edit Coupon" : "Create Coupon"}
          </DialogTitle>
          <DialogDescription className="text-center text-zinc-500">
            {isEditing
              ? "Update the coupon details"
              : "Create a new discount coupon"}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-8 px-6">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase text-xs font-bold text-zinc-500">
                      Code
                    </FormLabel>
                    <FormControl>
                      <Input
                        disabled={isLoading}
                        className="bg-zinc-300/50 border-0 focus-visible:ring-0 text-black focus-visible:ring-offset-0 uppercase"
                        placeholder="e.g. SUMMER20"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="discount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase text-xs font-bold text-zinc-500">
                      Discount (%)
                    </FormLabel>
                    <FormControl>
                      <Input
                        disabled={isLoading}
                        type="number"
                        min={1}
                        max={100}
                        className="bg-zinc-300/50 border-0 focus-visible:ring-0 text-black focus-visible:ring-offset-0"
                        placeholder="20"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="expiresAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase text-xs font-bold text-zinc-500">
                      Expires At (optional)
                    </FormLabel>
                    <FormControl>
                      <Input
                        disabled={isLoading}
                        type="datetime-local"
                        className="bg-zinc-300/50 border-0 focus-visible:ring-0 text-black focus-visible:ring-offset-0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="maxUses"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase text-xs font-bold text-zinc-500">
                      Max Uses (optional)
                    </FormLabel>
                    <FormControl>
                      <Input
                        disabled={isLoading}
                        type="number"
                        min={1}
                        className="bg-zinc-300/50 border-0 focus-visible:ring-0 text-black focus-visible:ring-offset-0"
                        placeholder="100"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Active</FormLabel>
                    </div>
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter className="bg-gray-100 px-6 py-4">
              <Button variant="primary" disabled={isLoading}>
                {isEditing ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
