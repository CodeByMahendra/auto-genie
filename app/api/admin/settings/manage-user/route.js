import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";



// get all users
export async function GET(req){
    const users = await prisma.user.findMany();
    return NextResponse.json({ users });
  }


  // update user role of admin
export async function PUT(req) {
    const { id, role } = await req.json();

    if (!id || !role) {
      return NextResponse.json({ error: "ID and role are required" }, { status: 400 });
    }

    try {
      const updatedUser = await prisma.user.update({
        where: { id },
        data: { role },
      });

      return NextResponse.json({ success: true, user: updatedUser }, { status: 200 });
    } catch (error) {
      console.error("Error updating user role:", error);
      return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
  }



