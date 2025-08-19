import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const {
      make,
      model,
      year,
      price,
      mileage,
      color,
      fuelType,
      transmission,
      seats,
      bodyType,
      status,
      featured,
      images,
      description,
    } = await req.json();

    // Required fields check
    if (!make || !model || !year || !price || !color || !images || images.length === 0) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Validate status manually
    const validStatuses = ["AVAILABLE", "SOLD", "UNAVAILABLE"];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      );
    }

    const newCar = await prisma.car.create({
      data: {
        make,
        model,
        year: Number(year),
        price: Number(price),
        mileage: Number(mileage) || 0,
        color,
        description: description || "",
        fuelType: fuelType || "Petrol",
        transmission: transmission || "Manual",
        seats: Number(seats) || 5,
        bodyType: bodyType || "Sedan",
        status: status || "AVAILABLE",
        featured: Boolean(featured),
        images,
      },
    });

    return NextResponse.json(
      { message: "Car uploaded successfully", car: newCar },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in upload car:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    const cars = await prisma.car.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: cars }, { status: 200 });
  } catch (error) {
    console.error("Error fetching cars:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE example
export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Car ID is required" }, { status: 400 });
    }

    const deletedCar = await prisma.car.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Car deleted successfully", car: deletedCar }, { status: 200 });
  } catch (error) {
    console.error("Error deleting car:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


export async function PUT(req) {
    try {
        const { id, make, model, year, price, mileage, color, fuelType, transmission, seats, bodyType, status, featured, images, description } = await req.json();

        if (!id || !make || !model || !year || !price || !color || !images) {
            return NextResponse.json({ error: "All fields are required" }, { status: 400 });
        }

        const updatedCar = await prisma.car.update({
            where: { id },
            data: {
                make,
                model,
                year,
                price,
                mileage: mileage || 0,
                color,
                description,
                fuelType: fuelType || "Petrol",
                transmission: transmission || "Manual",
                seats: seats || 5,
                bodyType: bodyType || "Sedan",
                status: status || "Available",
                featured: featured || false,
                images: images || []
            }
        });

        return NextResponse.json({ message: "Car updated successfully", car: updatedCar }, { status: 200 });
        
    } catch (error) {
        console.error("Error updating car:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}


export async function PATCH(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Car ID is required" }, { status: 400 });
    }

    const payload = await req.json();

    const updatedCar = await prisma.car.update({
      where: { id },
      data: {
        ...payload,
      },
    });

    return NextResponse.json(
      { success: true, message: "Car updated successfully", car: updatedCar },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating car:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
