import { AiOutlinePlayCircle } from "react-icons/ai";
import { AiOutlineArrowRight } from "react-icons/ai";
import { AiFillStar } from "react-icons/ai";
import Image from "next/image";
import hero from "../../../assets/hero.webp";
import "./hero.css";
import Link from "next/link";
export default function Hero() {
  return (
    <div className="flex hero max-[760px]:flex-col">
      <div className="relative w-5/12 flex-wrap pt-[10px] pl-3 items-center flex max-[760px]:w-full ">
        <h2 className="max-[760px]:mb-4 flex gap-1 items-center text-[16px] font-bold text-violet-800 bg-violet-300 w-fit rounded-md px-2 py-1">
          <AiFillStar /> Learn Today, Lead Tomorrow
        </h2>
        <div className="max-[760px]:justify-center flex flex-wrap max-[760px]:gap-4 max-[760px]:text-center">
          <h1 className="text-5xl font-bold mb-4 max-[1040px]:text-4xl ">
            Build Knowledge
            <br className="max-[760px]:hidden" />
            Build Your<span className="text-violet-800"> Future</span>
          </h1>
          <p className="text-[16px] text-gray-600">
            We provide high-quality education, expert instructors, and a
            supportive environment to help you achieve academic excellence.
          </p>
          <div className="my-4 flex gap-4">
            <button className="bg-violet-600 text-sm text-white rounded-sm py-2 px-4 flex items-center gap-1">
              <Link href="/login">Explore Courses</Link>
              <AiOutlineArrowRight />
            </button>
            <button className="flex items-center gap-1">
              <AiOutlinePlayCircle color="green" />
              <span>Watch Video</span>
            </button>
          </div>
        </div>
      </div>
      <div className="w-7/12 max-[760px]:w-full hero-image ">
        <Image
          src={hero}
          alt="hero"
          loading="eager"
          className=" w-full bg-cover h-full"
        />
      </div>
    </div>
  );
}
