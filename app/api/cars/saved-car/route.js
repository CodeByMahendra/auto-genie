import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const carId = searchParams.get("carId");

    if (!carId) {
      return NextResponse.json({
        success: false,
        error: "Car ID is required",
      }, { status: 400 });
    }

    // Assuming a fixed userId for now (replace with your own logic later)
    const userId = "demo-user-id";

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        error: "User not found",
      }, { status: 404 });
    }

    // Check if car exists
    const car = await prisma.car.findUnique({
      where: { id: carId },
    });

    if (!car) {
      return NextResponse.json({
        success: false,
        error: "Car not found",
      }, { status: 404 });
    }

    // Check if car is already saved
    const existingSave = await prisma.userSavedCar.findUnique({
      where: {
        userId_carId: {
          userId: user.id,
          carId,
        },
      },
    });

    if (existingSave) {
      // Remove saved car
      await prisma.userSavedCar.delete({
        where: {
          userId_carId: {
            userId: user.id,
            carId,
          },
        },
      });

      return NextResponse.json({
        success: true,
        saved: false,
        message: "Car removed from favorites",
      });
    }

    // Save the car
    await prisma.userSavedCar.create({
      data: {
        userId: user.id,
        carId,
      },
    });

    return NextResponse.json({
      success: true,
      saved: true,
      message: "Car added to favorites",
    });
  } catch (error) {
    console.error("Error toggling saved car:", error);
    return NextResponse.json({
      success: false,
      error: "Something went wrong",
    }, { status: 500 });
  }
}
