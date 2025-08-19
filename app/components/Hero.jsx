"use client";
import Image from "next/image";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="bg-gradient-to-br from-blue-50 to-purple-100 py-16">
      <div className="max-w-7xl mx-auto flex flex-col-reverse md:flex-row items-center px-6 md:px-12 gap-12">
        {/* Left Content */}
        <div className="w-full md:w-1/2 text-center md:text-left">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            Your Journey Starts with{" "}
            <span className="text-blue-600">AutoGenie</span>
          </h1>
          <p className="text-gray-600 mb-8 text-lg">
            Drive the elegance. Rent the luxury. Discover premium cars with AutoGenie.
          </p>
          <div className="flex justify-center md:justify-start gap-4">
            <Link href="/book-now">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl transition">
                Book Now
              </button>
            </Link>
            <Link href="/cars">
              <button className="border border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-xl transition">
                Explore Cars
              </button>
            </Link>
          </div>
        </div>

        {/* Right Image */}
        <div className="w-full md:w-1/2 flex justify-center">
          <Image
            src="https://images.unsplash.com/photo-1592198084033-aade902d1aae?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8ZmVycmFyaXxlbnwwfHwwfHx8MA%3D%3D"
            alt="Luxury Car Hero"
            width={550}
            height={400}
            className="object-contain rounded-2xl shadow-lg"
          />
        </div>
      </div>
    </section>
  );
}
