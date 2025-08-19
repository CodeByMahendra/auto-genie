import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const make = searchParams.get("make") || "";
    const bodyType = searchParams.get("bodyType") || "";
    const fuelType = searchParams.get("fuelType") || "";
    const transmission = searchParams.get("transmission") || "";
    const minPrice = parseFloat(searchParams.get("minPrice") || "0");
    const maxPrice = parseFloat(
      searchParams.get("maxPrice") || `${Number.MAX_SAFE_INTEGER}`
    );
    const sortBy = searchParams.get("sortBy") || "newest";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "6", 10);

    const where = {
      status: "AVAILABLE",
    };

    if (search) {
      where.OR = [
        { make: { contains: search, mode: "insensitive" } },
        { model: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (make) where.make = { equals: make, mode: "insensitive" };
    if (bodyType) where.bodyType = { equals: bodyType, mode: "insensitive" };
    if (fuelType) where.fuelType = { equals: fuelType, mode: "insensitive" };
    if (transmission)
      where.transmission = { equals: transmission, mode: "insensitive" };

    where.price = { gte: minPrice };
    if (!isNaN(maxPrice) && maxPrice < Number.MAX_SAFE_INTEGER) {
      where.price.lte = maxPrice;
    }

    const skip = (page - 1) * limit;

    let orderBy = { createdAt: "desc" };
    if (sortBy === "priceAsc") orderBy = { price: "asc" };
    if (sortBy === "priceDesc") orderBy = { price: "desc" };

    const totalCars = await prisma.car.count({ where });

    const cars = await prisma.car.findMany({
      where,
      take: limit,
      skip,
      orderBy,
    });

    return NextResponse.json({
      success: true,
      data: cars,
      pagination: {
        total: totalCars,
        page,
        limit,
        pages: Math.ceil(totalCars / limit),
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Unknown error" },
      { status: 500 }
    );
  }
}
