import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET dealership info with working hours
export async function GET(req) {
  console.log("🔄 GET /api/admin/settings/work-hour");
  try {
    const dealership = await prisma.dealershipInfo.findFirst({
      include: { workingHours: true },
    });

    if (!dealership) {
      return NextResponse.json({ error: "Dealership not found" }, { status: 404 });
    }

    return NextResponse.json(dealership);
  } catch (error) {
    console.error("❌ Failed to fetch settings:", error.message, error.stack);
    return new Response("Internal Server Error", { status: 500 });
  }
}

// PUT: Update dealership working hours
export async function PUT(req) {
  console.log("🔄 PUT /api/admin/settings/work-hour");
  try {
    const workingHours = await req.json();

    if (!Array.isArray(workingHours)) {
      return NextResponse.json({ error: "Invalid data format: expected array" }, { status: 400 });
    }

    const dealership = await prisma.dealershipInfo.findFirst();
    if (!dealership) {
      return NextResponse.json({ error: "Dealership not found" }, { status: 404 });
    }

    const dealershipId = dealership.id;

    // Validate each entry
    for (const hour of workingHours) {
      if (
        !hour.dayOfWeek ||
        typeof hour.openTime !== "string" ||
        typeof hour.closeTime !== "string" ||
        typeof hour.isOpen !== "boolean"
      ) {
        return NextResponse.json({ error: "Invalid working hour format" }, { status: 400 });
      }

      await prisma.workingHour.upsert({
        where: {
          dealershipId_dayOfWeek: {
            dealershipId,
            dayOfWeek: hour.dayOfWeek,
          },
        },
        update: {
          openTime: hour.openTime,
          closeTime: hour.closeTime,
          isOpen: hour.isOpen,
        },
        create: {
          dealershipId,
          dayOfWeek: hour.dayOfWeek,
          openTime: hour.openTime,
          closeTime: hour.closeTime,
          isOpen: hour.isOpen,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Error updating working hours:", error.message, error.stack);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
