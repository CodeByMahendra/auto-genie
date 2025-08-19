"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Upload, Pencil, Loader2 } from "lucide-react";
import { processCarImageWithAI } from "@/actions/addcar";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

const formSchema = z.object({
  make: z.string().min(1),
  model: z.string().min(1),
  year: z.string(),
  color: z.string(),
  price: z.string(),
  mileage: z.string(),
  fuelType: z.string(),
  transmission: z.string(),
  bodyType: z.string(),
  description: z.string(),
  status: z.enum(["AVAILABLE", "UNAVAILABLE", "SOLD"]),
  featured: z.boolean().optional(),
});

export default function AddCarForm() {
  const [mode, setMode] = useState("manual");
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const supabase = createClientComponentClient();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      make: "",
      model: "",
      year: "",
      color: "",
      price: "",
      mileage: "",
      fuelType: "",
      transmission: "",
      bodyType: "",
      description: "",
      status: "AVAILABLE",
      featured: false,
    },
  });

  const uploadImageToSupabase = async (file) => {
    const fileName = `${Date.now()}-${file.name}`;
    const { error } = await supabase.storage
      .from("car-images")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      console.error("Supabase upload error:", error);
      throw new Error("Failed to upload image");
    }

    const { data: publicUrlData } = supabase.storage
      .from("car-images")
      .getPublicUrl(fileName);

    return publicUrlData.publicUrl;
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      if (!imageFile) {
        toast.error("Please upload a car image.");
        return;
      }

      const imageUrl = await uploadImageToSupabase(imageFile);

      const payload = {
        ...data,
        year: Number(data.year),
        price: Number(data.price),
        mileage: Number(data.mileage),
        seats: 5,
        images: [imageUrl],
        status: data.status.toUpperCase(),
      };

      const response = await fetch("/api/admin/upload-car", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || "Upload failed");
      } else {
        toast.success("Car uploaded successfully!");
        reset();
        setImageFile(null);
      }
    } catch (err) {
      console.error("Submission error:", err);
      toast.error("Something went wrong while submitting");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);

    if (mode === "ai") {
      try {
        setLoading(true);
        const result = await processCarImageWithAI(file);

        if (result.success) {
          const aiData = result.data;
          Object.entries(aiData).forEach(([key, value]) => {
            if (key in formSchema.shape) {
              setValue(key, String(value));
            }
          });
          toast.success("Car details filled by AI!");
        } else {
          toast.error(result.error || "AI failed to process image");
        }
      } catch (err) {
        console.error(err);
        toast.error("Something went wrong with AI");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">Add New Car</h2>
        <div className="flex gap-2">
          <Button
            variant={mode === "manual" ? "default" : "outline"}
            onClick={() => setMode("manual")}
          >
            <Pencil className="w-4 h-4 mr-1" /> Manual
          </Button>
          <Button
            variant={mode === "ai" ? "default" : "outline"}
            onClick={() => setMode("ai")}
          >
            <Upload className="w-4 h-4 mr-1" /> AI
          </Button>
        </div>
      </div>

      <div>
        <label className="block mb-2 font-medium">Upload Car Image</label>
        <Input type="file" accept="image/*" onChange={handleImageUpload} />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {[
          "make",
          "model",
          "year",
          "color",
          "price",
          "mileage",
          "fuelType",
          "transmission",
          "bodyType",
          "description",
        ].map((field) => (
          <div key={field}>
            <Input
              placeholder={field[0].toUpperCase() + field.slice(1)}
              {...register(field)}
            />
            {errors[field] && (
              <p className="text-red-500 text-sm">
                {errors[field]?.message || "This field is required"}
              </p>
            )}
          </div>
        ))}

        {/* ✅ STATUS DROPDOWN */}
        <div>
          <label className="block font-medium mb-1">Status</label>
          <select
            {...register("status")}
            className="w-full border p-2 rounded-md"
          >
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="SOLD">SOLD</option>
            <option value="UNAVAILABLE">UNAVAILABLE</option>
          </select>
          {errors.status && (
            <p className="text-red-500 text-sm">
              {errors.status.message || "This field is required"}
            </p>
          )}
        </div>

        {/* ✅ FEATURED CHECKBOX */}
        <div className="flex items-center space-x-2">
          <input type="checkbox" {...register("featured")} />
          <label className="text-sm font-medium">Mark as Featured</label>
        </div>

        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Submitting...
            </>
          ) : (
            "Submit"
          )}
        </Button>
      </form>
    </div>
  );
}
